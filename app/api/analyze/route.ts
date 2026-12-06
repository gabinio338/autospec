import { NextResponse } from 'next/server';
import { GoogleGenAI, Type } from '@google/genai';

const singleCache = new Map<string, any>();
const compareCache = new Map<string, any>();

function isValidCarInput(text: string): boolean {
  const clean = text.trim();
  if (!clean || clean.length < 3 || clean.length > 350) return false;
  if (clean.startsWith('http://') || clean.startsWith('https://') || clean.includes('www.')) {
    const allowedDomains = [
      'myauto.ge', 'autopapa.ge', 'auto.ge', 'copart.com',
      'iaai.com', 'bidfax.info', 'autoastat.com', 'mobile.de',
      'autoscout24', 'cars.com', 'autotrader.com', 'encar.com',
    ];
    return allowedDomains.some((domain) => clean.toLowerCase().includes(domain));
  }
  const letters = clean.match(/[a-zA-Zა-ჰ]/g);
  return Boolean(letters && letters.length >= 2);
}

function isValidVin(vin?: string): boolean {
  if (!vin || !vin.trim()) return true;
  return /^[A-HJ-NPR-Z0-9]{17}$/.test(vin.trim().toUpperCase());
}

function calculateObjectiveScores(carName: string, damageText = '', isCritical = false) {
  const t = `${carName} ${damageText}`.toLowerCase();

  let rel = 7.6;
  let srv = 7.5;
  let liq = 7.7;

  if (/toyota|lexus|camry|prius|rav4|corolla|es\s?300|rx\s?350|rx\s?450|nx\s?300/.test(t)) {
    rel = 9.1; srv = 9.2; liq = 9.3;
  } else if (/honda|accord|civic|cr-v|mazda|cx-5|mazda\s?6|mazda\s?3/.test(t)) {
    rel = 8.6; srv = 8.2; liq = 8.4;
  } else if (/hyundai|kia|elantra|sonata|tucson|santa fe|optima|k5|sportage/.test(t)) {
    rel = 8.1; srv = 8.7; liq = 8.5;
  } else if (/subaru|crosstrek|forester|outback|impreza/.test(t)) {
    rel = 8.0; srv = 7.9; liq = 8.0;
  } else if (/bmw|mercedes|audi|volkswagen|vw|passat|jetta|tiguan|x1|x3|x5|320|330|530|c300|e350/.test(t)) {
    rel = 7.6; srv = 7.3; liq = 8.1;
  } else if (/ford|fusion|escape|mustang|chevrolet|malibu|cruze|equinox/.test(t)) {
    rel = 7.3; srv = 8.0; liq = 7.7;
  } else if (/porsche|land rover|range rover|jaguar|maserati|alfa romeo/.test(t)) {
    rel = 6.8; srv = 5.5; liq = 6.6;
  }

  const yearMatch = t.match(/\b(20\d{2})\b/);
  if (yearMatch) {
    const yr = Number(yearMatch[1]);
    if (yr >= 2021) { rel += 0.2; liq += 0.2; }
    else if (yr <= 2013) { rel -= 0.4; liq -= 0.3; }
  }

  if (/hybrid|ჰიბრიდ/.test(t)) {
    rel = Math.min(9.6, rel + 0.2);
    liq = Math.min(9.6, liq + 0.2);
  }

  if (isCritical || /flood|water|burn|ჩაძირ|დამწვარ|all over/.test(t)) {
    rel = Math.max(3.2, rel - 3.6);
    liq = Math.max(3.5, liq - 3.4);
  } else if (/front|rear|side|hail|salvage/.test(t)) {
    rel = Math.max(6.2, rel - 0.3);
  }

  const reliabilityScore = Number(Math.min(9.8, Math.max(2.5, rel)).toFixed(1));
  const serviceScore = Number(Math.min(9.8, Math.max(2.5, srv)).toFixed(1));
  const liquidityScore = Number(Math.min(9.8, Math.max(2.5, liq)).toFixed(1));
  const score = Number((reliabilityScore * 0.4 + serviceScore * 0.3 + liquidityScore * 0.3).toFixed(1));

  return { reliabilityScore, serviceScore, liquidityScore, score };
}
async function safeJinaFetch(targetUrl: string): Promise<string> {
  try {
    const res = await fetch(`https://jina.ai{targetUrl}`, { next: { revalidate: 3600 } });
    if (!res.ok) return '';
    const txt = await res.text();
    if (txt && txt.length > 350 && !txt.includes('404 Not Found') && !txt.includes('Just a moment')) {
      return txt.slice(0, 8000);
    }
  } catch {
    return '';
  }
  return '';
}

async function fetchDeepVinArchive(vin?: string): Promise<string> {
  const cleanVin = vin?.trim().toUpperCase();
  if (!cleanVin || cleanVin.length !== 17) return '';

  let archiveReport = `\n=== ოფიციალური VIN (${cleanVin}) სკანირების შედეგები ===`;

  const [nhtsaRes, autoastatTxt, bidhistoryTxt, statvinTxt] = await Promise.all([
    fetch(`https://dot.gov{cleanVin}?format=json`)
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null),
    safeJinaFetch(`https://autoastat.com{cleanVin}`),
    safeJinaFetch(`https://bidhistory.org{cleanVin}`),
    safeJinaFetch(`https://stat.vin{cleanVin}`),
  ]);

  const item = nhtsaRes?.Results?.[0];
  if (item && item.Make) {
    archiveReport += `\n[NHTSA ქარხნული რეესტრი]:
- მოდელი: ${item.ModelYear} ${item.Make} ${item.Model} ${item.Trim || ''}
- წარმოების ქვეყანა/ქარხანა: ${item.PlantCountry || 'უცნობი'} (${item.PlantCity || ''})
- ძრავი: ${item.DisplacementL ? item.DisplacementL + 'L' : ''} ${item.EngineCylinders ? item.EngineCylinders + ' ცილინდრი' : ''} (${item.FuelTypePrimary || ''})
- გადაცემათა კოლოფი / ამძრაობა: ${item.TransmissionStyle || ''} / ${item.DriveType || ''}`;
  }

  const auctionData = [autoastatTxt, bidhistoryTxt, statvinTxt].filter(Boolean).join('\n---\n');
  if (auctionData) {
    archiveReport += `\n[აუქციონის საჯარო არქივი (Copart / IAAI)]:\n${auctionData.slice(0, 12000)}`;
  } else {
    archiveReport += `\n[აუქციონის საჯარო არქივი]: ამ VIN კოდზე საჯარო ლოტი არ მოიძებნა.`;
  }

  return archiveReport;
}

async function fetchUrlContent(text: string): Promise<{ content: string; extractedVin: string }> {
  const clean = text.trim();
  if (!clean.startsWith('http')) return { content: clean, extractedVin: '' };
  const baseUrl = clean.split('?')[0];

  const extractedText = await safeJinaFetch(baseUrl);
  if (extractedText) {
    const vinMatch = extractedText.match(/\b[A-HJ-NPR-Z0-9]{17}\b/);
    return {
      content: `ლინკი: ${baseUrl}\nგანცხადებიდან ამოღებული მონაცემები:\n${extractedText.slice(0, 14000)}`,
      extractedVin: vinMatch ? vinMatch[0] : '',
    };
  }
  return { content: baseUrl, extractedVin: '' };
}

async function generateWithFallback(ai: GoogleGenAI, params: any) {
  try {
    return await ai.models.generateContent({ model: 'gemini-3.5-flash-lite', ...params });
  } catch (err: any) {
    if (err?.status === 429 || String(err?.message).includes('429')) {
      return await ai.models.generateContent({ model: 'gemini-3.5-flash', ...params });
    }
    throw err;
  }
}
export async function POST(req: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: 'API გასაღები ვერ მოიძებნა.' }, { status: 500 });

    const ai = new GoogleGenAI({ apiKey });
    const { mode, input, inputB, vin } = await req.json();

    if (input && !isValidCarInput(input)) {
      return NextResponse.json({ error: 'შეიყვანეთ ვალიდური ავტო-განცხადების ბმული ან მოდელი.' }, { status: 400 });
    }
    if (inputB && !isValidCarInput(inputB)) {
      return NextResponse.json({ error: 'მეორე ავტომობილის ბმული ან მოდელი არასწორია.' }, { status: 400 });
    }
    if (!isValidVin(vin)) {
      return NextResponse.json({ error: 'VIN კოდი უნდა შედგებოდეს 17 სიმბოლოსგან.' }, { status: 400 });
    }

    if (mode === 'compare') {
      if (!input || !inputB) return NextResponse.json({ error: 'შეიყვანეთ ორივე ავტომობილი' }, { status: 400 });
      const keyA = input.trim().split('?')[0].toLowerCase();
      const keyB = inputB.trim().split('?')[0].toLowerCase();
      const pairKey = `${keyA}|||${keyB}`;
      if (compareCache.has(pairKey)) return NextResponse.json({ result: compareCache.get(pairKey) });

      const [resA, resB] = await Promise.all([fetchUrlContent(input), fetchUrlContent(inputB)]);
      const response = await generateWithFallback(ai, {
        contents: `შენ ხარ ავტო-ექსპერტი საქართველოში. შეადარე ეს ორი ავტომობილი. მიუთითე თითოეულის ზუსტი სახელი (წელი, მარკა, მოდელი) და დაზიანება თუ ჩანს. არ გამოიყენო ემოჯები.\nA: ${resA.content}\nB: ${resB.content}`,
        config: {
          temperature: 0,
          seed: 42,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              carAName: { type: Type.STRING },
              carBName: { type: Type.STRING },
              carACriticalDamage: { type: Type.BOOLEAN },
              carAPrimaryDamage: { type: Type.STRING },
              carBCriticalDamage: { type: Type.BOOLEAN },
              carBPrimaryDamage: { type: Type.STRING },
              winnerReason: { type: Type.STRING },
              reliabilityComparison: { type: Type.STRING },
              maintenanceComparison: { type: Type.STRING },
              resaleComparison: { type: Type.STRING },
            },
            required: [
              'carAName', 'carBName', 'carACriticalDamage', 'carAPrimaryDamage',
              'carBCriticalDamage', 'carBPrimaryDamage', 'winnerReason',
              'reliabilityComparison', 'maintenanceComparison', 'resaleComparison',
            ],
          },
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      const cachedA = Array.from(singleCache.entries()).find(([k]) => k.startsWith(`${keyA}:`))?.[1];
      const cachedB = Array.from(singleCache.entries()).find(([k]) => k.startsWith(`${keyB}:`))?.[1];

      const scoresA = cachedA
        ? { score: cachedA.score }
        : calculateObjectiveScores(parsed.carAName, parsed.carAPrimaryDamage, parsed.carACriticalDamage);

      const scoresB = cachedB
        ? { score: cachedB.score }
        : calculateObjectiveScores(parsed.carBName, parsed.carBPrimaryDamage, parsed.carBCriticalDamage);

      const winner = scoresA.score >= scoresB.score ? parsed.carAName : parsed.carBName;

      const finalCompare = {
        carAName: parsed.carAName,
        carBName: parsed.carBName,
        carAScore: scoresA.score,
        carBScore: scoresB.score,
        winner,
        winnerReason: parsed.winnerReason,
        reliabilityComparison: parsed.reliabilityComparison,
        maintenanceComparison: parsed.maintenanceComparison,
        resaleComparison: parsed.resaleComparison,
      };
      compareCache.set(pairKey, finalCompare);
      return NextResponse.json({ result: finalCompare });
    }

    if (!input && !vin) return NextResponse.json({ error: 'შეიყვანეთ ლინკი, მოდელი ან VIN კოდი' }, { status: 400 });
    const urlResult = input ? await fetchUrlContent(input) : { content: '', extractedVin: '' };
    const effectiveVin = (vin?.trim() || urlResult.extractedVin || '').toUpperCase();
    const singleKey = `${(input || '').trim().split('?')[0].toLowerCase()}:${effectiveVin}`;
    if (singleCache.has(singleKey)) return NextResponse.json({ result: singleCache.get(singleKey) });

    const vinInfo = await fetchDeepVinArchive(effectiveVin);
    const response = await generateWithFallback(ai, {
      contents: `შენ ხარ საქართველოს წამყვანი ავტო-აუდიტორი. გააკეთე კონკრეტულ ფაქტებსა და ციფრებზე დაფუძნებული ანალიზი.
თუ მონაცემებში ჩანს აუქციონის დეტალები (თარიღი, ლოკაცია, პირველადი დაზიანება, მეორადი დაზიანება, გარბენი აუქციონზე, Run & Drive, გასაღები), აუცილებლად შეავსე ზუსტად მაგ მონაცემებით. თუ არ მოიძებნა, ჩაწერე "მონაცემი არ მოიძებნა".
არ გამოიყენო ემოჯები.\n\nმონაცემები:\n${urlResult.content}\n${vinInfo}`,
      config: {
        temperature: 0,
        seed: 42,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            carTitle: { type: Type.STRING },
            specsSummary: { type: Type.STRING },
            isCriticalDamage: { type: Type.BOOLEAN },
            verdictBadge: { type: Type.STRING },
            marketPriceRange: { type: Type.STRING },
            targetBuyPrice: { type: Type.STRING },
            originCountry: { type: Type.STRING },
            auctionDate: { type: Type.STRING },
            auctionLocation: { type: Type.STRING },
            primaryDamage: { type: Type.STRING },
            secondaryDamage: { type: Type.STRING },
            auctionMileage: { type: Type.STRING },
            runAndDriveStatus: { type: Type.STRING },
            hasKeys: { type: Type.STRING },
            mileageAndCondition: { type: Type.STRING },
            partsPricing: { type: Type.ARRAY, items: { type: Type.STRING } },
            estimatedMaintenanceYearly: { type: Type.STRING },
            fuelConsumptionReal: { type: Type.STRING },
            marketAnalysis: { type: Type.STRING },
            weakPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
            redFlags: { type: Type.ARRAY, items: { type: Type.STRING } },
            checklist: { type: Type.ARRAY, items: { type: Type.STRING } },
            finalVerdict: { type: Type.STRING },
          },
          required: [
            'carTitle', 'specsSummary', 'isCriticalDamage', 'verdictBadge', 'marketPriceRange',
            'targetBuyPrice', 'originCountry', 'auctionDate', 'auctionLocation', 'primaryDamage',
            'secondaryDamage', 'auctionMileage', 'runAndDriveStatus', 'hasKeys', 'mileageAndCondition',
            'partsPricing', 'estimatedMaintenanceYearly', 'fuelConsumptionReal', 'marketAnalysis',
            'weakPoints', 'redFlags', 'checklist', 'finalVerdict',
          ],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    const scores = calculateObjectiveScores(
      parsed.carTitle,
      `${parsed.primaryDamage} ${parsed.secondaryDamage}`,
      Boolean(parsed.isCriticalDamage)
    );

    parsed.reliabilityScore = scores.reliabilityScore;
    parsed.serviceScore = scores.serviceScore;
    parsed.liquidityScore = scores.liquidityScore;
    parsed.score = scores.score;
    if (effectiveVin) parsed.vinCode = effectiveVin;

    singleCache.set(singleKey, parsed);
    return NextResponse.json({ result: parsed });
  } catch {
    return NextResponse.json({ error: 'სერვერი გადატვირთულია, სცადეთ 10 წამში.' }, { status: 500 });
  }
}
