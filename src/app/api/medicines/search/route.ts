import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/tenant/context";
import { handleApiError } from "@/lib/security/http";

export interface MedicineSuggestion {
  name: string;
  brandName: string;
  genericName: string;
  manufacturer: string;
  dosageForm: string;
  strength: string;
  packSize: string;
  category: string;
  source: "India Catalog" | "openFDA" | "RxNorm";
}

// Instant offline catalog of top everyday Indian retail & hospital pharmacy medicines
const INDIAN_MEDICINE_CATALOG: Omit<MedicineSuggestion, "source">[] = [
  { name: "Dolo 650 Tablet", brandName: "Dolo 650", genericName: "Paracetamol", manufacturer: "Micro Labs Ltd", dosageForm: "Tablet", strength: "650 mg", packSize: "15 Tablets", category: "Fever & Pain" },
  { name: "Calpol 500 Tablet", brandName: "Calpol 500", genericName: "Paracetamol", manufacturer: "GSK Pharmaceuticals", dosageForm: "Tablet", strength: "500 mg", packSize: "15 Tablets", category: "Fever & Pain" },
  { name: "Crocin Advance 500", brandName: "Crocin Advance", genericName: "Paracetamol", manufacturer: "Haleon India", dosageForm: "Tablet", strength: "500 mg", packSize: "20 Tablets", category: "Fever & Pain" },
  { name: "Combiflam Tablet", brandName: "Combiflam", genericName: "Ibuprofen + Paracetamol", manufacturer: "Sanofi India", dosageForm: "Tablet", strength: "400mg + 325mg", packSize: "20 Tablets", category: "Pain Relief" },
  { name: "Zerodol SP Tablet", brandName: "Zerodol SP", genericName: "Aceclofenac + Paracetamol + Serratiopeptidase", manufacturer: "Ipca Laboratories", dosageForm: "Tablet", strength: "100mg + 325mg + 15mg", packSize: "10 Tablets", category: "Pain Relief" },
  { name: "Zerodol P Tablet", brandName: "Zerodol P", genericName: "Aceclofenac + Paracetamol", manufacturer: "Ipca Laboratories", dosageForm: "Tablet", strength: "100mg + 325mg", packSize: "10 Tablets", category: "Pain Relief" },
  { name: "Meftal Spas Tablet", brandName: "Meftal Spas", genericName: "Mefenamic Acid + Dicyclomine", manufacturer: "Blue Cross Labs", dosageForm: "Tablet", strength: "250mg + 10mg", packSize: "10 Tablets", category: "Pain Relief" },
  { name: "Saridon Tablet", brandName: "Saridon", genericName: "Propyphenazone + Paracetamol + Caffeine", manufacturer: "Bayer India", dosageForm: "Tablet", strength: "150mg + 250mg + 50mg", packSize: "10 Tablets", category: "Headache" },
  { name: "Pan-D Capsule", brandName: "Pan-D", genericName: "Pantoprazole + Domperidone", manufacturer: "Alkem Laboratories", dosageForm: "Capsule", strength: "40mg + 30mg", packSize: "15 Capsules", category: "Acidity & Gas" },
  { name: "Pan 40 Tablet", brandName: "Pan 40", genericName: "Pantoprazole", manufacturer: "Alkem Laboratories", dosageForm: "Tablet", strength: "40 mg", packSize: "15 Tablets", category: "Acidity & Gas" },
  { name: "Pantocid D SR Capsule", brandName: "Pantocid D SR", genericName: "Pantoprazole + Domperidone", manufacturer: "Sun Pharma", dosageForm: "Capsule", strength: "40mg + 30mg", packSize: "15 Capsules", category: "Acidity & Gas" },
  { name: "Pantocid IV 40mg", brandName: "Pantocid IV", genericName: "Pantoprazole Sodium", manufacturer: "Sun Pharma", dosageForm: "Injection", strength: "40 mg", packSize: "1 Vial", category: "Hospital / Critical" },
  { name: "Rablet D Capsule", brandName: "Rablet D", genericName: "Rabeprazole + Domperidone", manufacturer: "Lupin Ltd", dosageForm: "Capsule", strength: "20mg + 30mg", packSize: "15 Capsules", category: "Acidity & Gas" },
  { name: "Omez 20 Capsule", brandName: "Omez 20", genericName: "Omeprazole", manufacturer: "Dr. Reddy's Laboratories", dosageForm: "Capsule", strength: "20 mg", packSize: "20 Capsules", category: "Acidity & Gas" },
  { name: "Aciloc 150 Tablet", brandName: "Aciloc 150", genericName: "Ranitidine", manufacturer: "Cadila Pharmaceuticals", dosageForm: "Tablet", strength: "150 mg", packSize: "30 Tablets", category: "Acidity & Gas" },
  { name: "Digene Mint Gel", brandName: "Digene", genericName: "Aluminium Hydroxide + Magnesium Hydroxide + Simethicone", manufacturer: "Abbott India", dosageForm: "Syrup", strength: "200 ml", packSize: "200 ml Bottle", category: "Acidity & Gas" },
  { name: "Gelusil MPS Liquid", brandName: "Gelusil MPS", genericName: "Antacid + Simethicone", manufacturer: "Pfizer India", dosageForm: "Syrup", strength: "200 ml", packSize: "200 ml Bottle", category: "Acidity & Gas" },
  { name: "Augmentin 625 Duo", brandName: "Augmentin 625 Duo", genericName: "Amoxycillin + Clavulanic Acid", manufacturer: "GSK Pharmaceuticals", dosageForm: "Tablet", strength: "500mg + 125mg", packSize: "10 Tablets", category: "Antibiotic" },
  { name: "Moxikind CV 625", brandName: "Moxikind CV 625", genericName: "Amoxycillin + Clavulanic Acid", manufacturer: "Mankind Pharma", dosageForm: "Tablet", strength: "500mg + 125mg", packSize: "10 Tablets", category: "Antibiotic" },
  { name: "Azithral 500 Tablet", brandName: "Azithral 500", genericName: "Azithromycin", manufacturer: "Alembic Pharmaceuticals", dosageForm: "Tablet", strength: "500 mg", packSize: "5 Tablets", category: "Antibiotic" },
  { name: "Azee 500 Tablet", brandName: "Azee 500", genericName: "Azithromycin", manufacturer: "Cipla Ltd", dosageForm: "Tablet", strength: "500 mg", packSize: "5 Tablets", category: "Antibiotic" },
  { name: "Taxim-O 200 Tablet", brandName: "Taxim-O 200", genericName: "Cefixime", manufacturer: "Alkem Laboratories", dosageForm: "Tablet", strength: "200 mg", packSize: "10 Tablets", category: "Antibiotic" },
  { name: "Monocef 1g Injection", brandName: "Monocef 1g", genericName: "Ceftriaxone", manufacturer: "Aristo Pharmaceuticals", dosageForm: "Injection", strength: "1 gm", packSize: "1 Vial", category: "Hospital / Antibiotic" },
  { name: "Ciplox 500 Tablet", brandName: "Ciplox 500", genericName: "Ciprofloxacin", manufacturer: "Cipla Ltd", dosageForm: "Tablet", strength: "500 mg", packSize: "10 Tablets", category: "Antibiotic" },
  { name: "Oflox OZ Tablet", brandName: "Oflox OZ", genericName: "Ofloxacin + Ornidazole", manufacturer: "Cipla Ltd", dosageForm: "Tablet", strength: "200mg + 500mg", packSize: "10 Tablets", category: "Antibiotic" },
  { name: "Allegra 120 Tablet", brandName: "Allegra 120", genericName: "Fexofenadine", manufacturer: "Sanofi India", dosageForm: "Tablet", strength: "120 mg", packSize: "10 Tablets", category: "Allergy" },
  { name: "Montair LC Tablet", brandName: "Montair LC", genericName: "Montelukast + Levocetirizine", manufacturer: "Cipla Ltd", dosageForm: "Tablet", strength: "10mg + 5mg", packSize: "15 Tablets", category: "Allergy" },
  { name: "Okacet Tablet", brandName: "Okacet", genericName: "Cetirizine", manufacturer: "Cipla Ltd", dosageForm: "Tablet", strength: "10 mg", packSize: "10 Tablets", category: "Allergy" },
  { name: "Avil 25 Tablet", brandName: "Avil 25", genericName: "Pheniramine Maleate", manufacturer: "Sanofi India", dosageForm: "Tablet", strength: "25 mg", packSize: "15 Tablets", category: "Allergy" },
  { name: "Ascoril LS Syrup", brandName: "Ascoril LS", genericName: "Ambroxol + Levosalbutamol + Guaifenesin", manufacturer: "Glenmark Pharma", dosageForm: "Syrup", strength: "100 ml", packSize: "100 ml Bottle", category: "Cough & Cold" },
  { name: "Benadryl Cough Syrup", brandName: "Benadryl", genericName: "Diphenhydramine + Ammonium Chloride", manufacturer: "Johnson & Johnson", dosageForm: "Syrup", strength: "150 ml", packSize: "150 ml Bottle", category: "Cough & Cold" },
  { name: "Sinarest New Tablet", brandName: "Sinarest", genericName: "Paracetamol + Phenylephrine + Chlorpheniramine", manufacturer: "Centaur Pharma", dosageForm: "Tablet", strength: "500mg + 10mg + 2mg", packSize: "10 Tablets", category: "Cough & Cold" },
  { name: "Cheston Cold Tablet", brandName: "Cheston Cold", genericName: "Cetirizine + Paracetamol + Phenylephrine", manufacturer: "Cipla Ltd", dosageForm: "Tablet", strength: "5mg + 325mg + 10mg", packSize: "10 Tablets", category: "Cough & Cold" },
  { name: "Otrivin Oxy Fast Relief", brandName: "Otrivin Oxy", genericName: "Oxymetazoline", manufacturer: "Haleon India", dosageForm: "Nasal Spray", strength: "0.05%", packSize: "10 ml Bottle", category: "Cough & Cold" },
  { name: "Glycomet 500 SR Tablet", brandName: "Glycomet 500 SR", genericName: "Metformin", manufacturer: "USV Pvt Ltd", dosageForm: "Tablet", strength: "500 mg", packSize: "20 Tablets", category: "Diabetes" },
  { name: "Glycomet GP 1 Tablet", brandName: "Glycomet GP 1", genericName: "Glimepiride + Metformin", manufacturer: "USV Pvt Ltd", dosageForm: "Tablet", strength: "1mg + 500mg", packSize: "15 Tablets", category: "Diabetes" },
  { name: "Janumet 50/500 Tablet", brandName: "Janumet", genericName: "Sitagliptin + Metformin", manufacturer: "MSD Pharmaceuticals", dosageForm: "Tablet", strength: "50mg + 500mg", packSize: "15 Tablets", category: "Diabetes" },
  { name: "Actrapid 40 IU Vial", brandName: "Actrapid 40 IU", genericName: "Human Insulin (Soluble)", manufacturer: "Novo Nordisk", dosageForm: "Injection", strength: "40 IU/ml", packSize: "10 ml Vial", category: "Diabetes / Hospital" },
  { name: "Lantus SoloStar Pen", brandName: "Lantus", genericName: "Insulin Glargine", manufacturer: "Sanofi India", dosageForm: "Injection", strength: "100 IU/ml", packSize: "3 ml Pen", category: "Diabetes / Hospital" },
  { name: "Telma 40 Tablet", brandName: "Telma 40", genericName: "Telmisartan", manufacturer: "Glenmark Pharma", dosageForm: "Tablet", strength: "40 mg", packSize: "30 Tablets", category: "Blood Pressure" },
  { name: "Amlokind 5 Tablet", brandName: "Amlokind 5", genericName: "Amlodipine", manufacturer: "Mankind Pharma", dosageForm: "Tablet", strength: "5 mg", packSize: "15 Tablets", category: "Blood Pressure" },
  { name: "Ecosprin 75 Tablet", brandName: "Ecosprin 75", genericName: "Aspirin", manufacturer: "USV Pvt Ltd", dosageForm: "Tablet", strength: "75 mg", packSize: "14 Tablets", category: "Cardiac" },
  { name: "Ecosprin AV 75/10", brandName: "Ecosprin AV", genericName: "Aspirin + Atorvastatin", manufacturer: "USV Pvt Ltd", dosageForm: "Capsule", strength: "75mg + 10mg", packSize: "15 Capsules", category: "Cardiac" },
  { name: "Atorva 10 Tablet", brandName: "Atorva 10", genericName: "Atorvastatin", manufacturer: "Zydus Lifesciences", dosageForm: "Tablet", strength: "10 mg", packSize: "15 Tablets", category: "Cardiac" },
  { name: "Thyronorm 50 mcg", brandName: "Thyronorm 50", genericName: "Levothyroxine", manufacturer: "Abbott India", dosageForm: "Tablet", strength: "50 mcg", packSize: "120 Tablets", category: "Thyroid" },
  { name: "Eltroxin 100 mcg", brandName: "Eltroxin 100", genericName: "Levothyroxine", manufacturer: "GSK Pharmaceuticals", dosageForm: "Tablet", strength: "100 mcg", packSize: "120 Tablets", category: "Thyroid" },
  { name: "Shelcal 500 Tablet", brandName: "Shelcal 500", genericName: "Calcium Carbonate + Vitamin D3", manufacturer: "Torrent Pharma", dosageForm: "Tablet", strength: "500mg + 250IU", packSize: "15 Tablets", category: "Vitamins & Supplements" },
  { name: "Becosules Capsule", brandName: "Becosules", genericName: "Vitamin B-Complex + Vitamin C", manufacturer: "Pfizer India", dosageForm: "Capsule", strength: "Standard", packSize: "20 Capsules", category: "Vitamins & Supplements" },
  { name: "Neurobion Forte Tablet", brandName: "Neurobion Forte", genericName: "Vitamin B1 + B6 + B12", manufacturer: "Procter & Gamble Health", dosageForm: "Tablet", strength: "Standard", packSize: "30 Tablets", category: "Vitamins & Supplements" },
  { name: "Zincovit Tablet", brandName: "Zincovit", genericName: "Multivitamin + Multimineral + Grape Seed", manufacturer: "Apex Laboratories", dosageForm: "Tablet", strength: "Standard", packSize: "15 Tablets", category: "Vitamins & Supplements" },
  { name: "Limcee 500 Chewable", brandName: "Limcee 500", genericName: "Vitamin C (Ascorbic Acid)", manufacturer: "Abbott India", dosageForm: "Tablet", strength: "500 mg", packSize: "15 Tablets", category: "Vitamins & Supplements" },
  { name: "Evion 400 Capsule", brandName: "Evion 400", genericName: "Vitamin E", manufacturer: "Procter & Gamble Health", dosageForm: "Capsule", strength: "400 mg", packSize: "10 Capsules", category: "Vitamins & Supplements" },
  { name: "Uprise-D3 60K Capsule", brandName: "Uprise-D3 60K", genericName: "Cholecalciferol (Vitamin D3)", manufacturer: "Alkem Laboratories", dosageForm: "Capsule", strength: "60000 IU", packSize: "8 Capsules", category: "Vitamins & Supplements" },
  { name: "Electral ORS Powder", brandName: "Electral ORS", genericName: "Oral Rehydration Salts (WHO Formula)", manufacturer: "FDC Ltd", dosageForm: "Powder", strength: "21.8 g", packSize: "1 Sachet", category: "Hydration" },
  { name: "Ondem 4 Tablet", brandName: "Ondem 4", genericName: "Ondansetron", manufacturer: "Alkem Laboratories", dosageForm: "Tablet", strength: "4 mg", packSize: "10 Tablets", category: "Nausea & Vomiting" },
  { name: "Volini Pain Relief Gel", brandName: "Volini Gel", genericName: "Diclofenac + Linseed Oil + Menthol", manufacturer: "Sun Pharma", dosageForm: "Gel", strength: "30 g", packSize: "30 g Tube", category: "Pain Relief" },
  { name: "Betadine 5% Ointment", brandName: "Betadine", genericName: "Povidone-Iodine", manufacturer: "Win-Medicare", dosageForm: "Ointment", strength: "5% w/w", packSize: "20 g Tube", category: "Antiseptic" },
  { name: "Soframycin Skin Cream", brandName: "Soframycin", genericName: "Framycetin Sulphate", manufacturer: "Sanofi India", dosageForm: "Cream", strength: "1% w/w", packSize: "30 g Tube", category: "Skin Care" },
  { name: "Adrenaline 1mg/ml Injection", brandName: "Adrenaline 1 mg", genericName: "Adrenaline Bitartrate", manufacturer: "Neon Labs", dosageForm: "Injection", strength: "1 mg/ml", packSize: "1 Ampoule", category: "Hospital / Emergency" },
  { name: "Deriphyllin Retard 150", brandName: "Deriphyllin Retard", genericName: "Etofylline + Theophylline", manufacturer: "Zydus Lifesciences", dosageForm: "Tablet", strength: "150 mg", packSize: "30 Tablets", category: "Respiratory" },
  { name: "Asthalin Inhaler", brandName: "Asthalin Inhaler", genericName: "Salbutamol", manufacturer: "Cipla Ltd", dosageForm: "Inhaler", strength: "100 mcg", packSize: "200 MD Inhaler", category: "Respiratory" },
  { name: "Liv.52 DS Tablet", brandName: "Liv.52 DS", genericName: "Herbal Liver Tonic Formula", manufacturer: "Himalaya Wellness", dosageForm: "Tablet", strength: "DS", packSize: "60 Tablets", category: "Ayurvedic" },
];

async function searchOpenFDA(query: string): Promise<MedicineSuggestion[]> {
  try {
    const encoded = encodeURIComponent(`brand_name:${query}*`);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(
      `https://api.fda.gov/drug/ndc.json?search=${encoded}&limit=6`,
      { signal: controller.signal, next: { revalidate: 3600 } }
    );
    clearTimeout(timer);
    if (!res.ok) return [];
    const data = await res.json();
    const rows: any[] = Array.isArray(data?.results) ? data.results : [];
    return rows.map((r) => {
      const brand = String(r.brand_name || "").trim();
      const generic = String(r.generic_name || "").trim();
      const strength = Array.isArray(r.active_ingredients)
        ? r.active_ingredients
            .map((a: any) => a?.strength)
            .filter(Boolean)
            .slice(0, 2)
            .join(" + ")
        : "";
      return {
        name: brand || generic,
        brandName: brand || generic,
        genericName: generic,
        manufacturer: String(r.labeler_name || "").trim(),
        dosageForm: String(r.dosage_form || "").trim(),
        strength,
        packSize: "",
        category: String(r.product_type || "Medicine").replace(/HUMAN\s+/i, "").trim(),
        source: "openFDA" as const,
      };
    });
  } catch {
    return [];
  }
}

async function searchRxNorm(query: string): Promise<MedicineSuggestion[]> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(
      `https://rxnav.nlm.nih.gov/REST/drugs.json?name=${encodeURIComponent(query)}`,
      { signal: controller.signal, next: { revalidate: 3600 } }
    );
    clearTimeout(timer);
    if (!res.ok) return [];
    const data = await res.json();
    const groups: any[] = data?.drugGroup?.conceptGroup || [];
    const out: MedicineSuggestion[] = [];
    for (const grp of groups) {
      for (const prop of grp?.conceptProperties || []) {
        if (out.length >= 5) break;
        const fullName = String(prop?.name || "").trim();
        if (!fullName) continue;
        out.push({
          name: fullName.split("[")[0]?.trim() || fullName,
          brandName: fullName.match(/\[([^\]]+)\]/)?.[1] || fullName.split(" ")[0] || fullName,
          genericName: String(prop?.synonym || fullName.split("[")[0] || "").trim().slice(0, 100),
          manufacturer: "",
          dosageForm: "",
          strength: "",
          packSize: "",
          category: "Medicine",
          source: "RxNorm",
        });
      }
      if (out.length >= 5) break;
    }
    return out;
  } catch {
    return [];
  }
}

export async function GET(req: NextRequest) {
  try {
    await requireAuth(req);
    const q = (req.nextUrl.searchParams.get("q") || "").trim();
    if (q.length < 2) {
      return NextResponse.json({ results: [] });
    }

    const lower = q.toLowerCase();
    const localMatches: MedicineSuggestion[] = INDIAN_MEDICINE_CATALOG.filter(
      (m) =>
        m.name.toLowerCase().includes(lower) ||
        m.brandName.toLowerCase().includes(lower) ||
        m.genericName.toLowerCase().includes(lower) ||
        m.manufacturer.toLowerCase().includes(lower)
    )
      .slice(0, 8)
      .map((m) => ({ ...m, source: "India Catalog" as const }));

    // Query free government APIs in parallel when local results are fewer than 6
    const [fdaResults, rxResults] =
      localMatches.length < 6
        ? await Promise.all([searchOpenFDA(q), searchRxNorm(q)])
        : [[], []];

    const seen = new Set<string>();
    const merged: MedicineSuggestion[] = [];
    for (const item of [...localMatches, ...fdaResults, ...rxResults]) {
      const key = `${item.brandName.toLowerCase()}|${item.genericName.toLowerCase()}`;
      if (!item.name || seen.has(key)) continue;
      seen.add(key);
      merged.push(item);
      if (merged.length >= 12) break;
    }

    return NextResponse.json({ results: merged });
  } catch (err) {
    return handleApiError(err);
  }
}
