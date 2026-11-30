-- Generated from data/nairobiBylaws.json.
-- All imported content is review-only; this script never publishes it.
DO $import$
DECLARE
  seed jsonb := '[
  {
    "category": "Designated Trading Zones",
    "title": "Trading zones and hawking",
    "source": "Nairobi City County Trade Licensing Act, 2019",
    "url": "https://nairobiassembly.go.ke/ncca/wp-content/uploads/act/2019/Nairobi-City-County-Trade-Licensing-Act-2019-.pdf",
    "rules": [
      "A person trading as a hawker or street vendor must hold a valid licence from the County Directorate.",
      "Trade only in premises or places lawfully designated by the County.",
      "A licence holder must comply with licence conditions and renewal requirements.",
      "Trading outside designated areas or operating without a licence is an offence."
    ]
  },
  {
    "category": "Display & Storage Rules",
    "title": "Display and storage requirements",
    "source": "Nairobi City County Trade Licensing Act, 2019",
    "url": "https://nairobiassembly.go.ke/ncca/wp-content/uploads/act/2019/Nairobi-City-County-Trade-Licensing-Act-2019-.pdf",
    "rules": [
      "Goods and trading structures must not obstruct roads, footpaths or emergency access.",
      "The trading area must be kept orderly and hygienic.",
      "Use approved storage areas and do not abandon materials on public land.",
      "Keep licences and premises records available for inspection."
    ]
  },
  {
    "category": "Impoundment & Recovery",
    "title": "Impoundment and recovery",
    "source": "Nairobi City County Public Nuisance Act, 2021",
    "url": "https://nairobiassembly.go.ke/ncca/wp-content/uploads/act/2021/The-Nairobi-City-County-Public-Nuisance-Act-2021.pdf",
    "rules": [
      "Unlawfully placed goods or structures may be removed or seized by authorised county officers.",
      "Request an itemised seizure notice and an authorised release procedure.",
      "Keep proof of ownership and all payment receipts when recovering goods.",
      "An aggrieved person should use the County''s formal complaint or review process."
    ]
  },
  {
    "category": "Market Stall Allocation",
    "title": "Market stall allocation",
    "source": "Nairobi City County Trade Licensing Act, 2019",
    "url": "https://nairobiassembly.go.ke/ncca/wp-content/uploads/act/2019/Nairobi-City-County-Trade-Licensing-Act-2019-.pdf",
    "rules": [
      "Apply through the County market or trade licensing office.",
      "A stall or licence may be subject to conditions on use, transfer and renewal.",
      "Pay approved fees only through an authorised county payment channel.",
      "The allocation must not be assigned or used outside its approved terms."
    ]
  },
  {
    "category": "Parking Fees",
    "title": "Parking fees and controlled parking",
    "source": "Nairobi City County Transport Act, 2020",
    "url": "https://nairobiassembly.go.ke/ncca/wp-content/uploads/act/2021/Nairobi-City-County-Transport-Act-2020.pdf",
    "rules": [
      "Pay the applicable county fee in a designated parking zone.",
      "Observe road signs, marked bays and applicable restriction periods.",
      "Keep the payment confirmation available for inspection.",
      "Counterfeit or fraudulent payment is an offence."
    ]
  },
  {
    "category": "Clamping & Towing",
    "title": "Clamping and towing",
    "source": "Nairobi City County Transport Act, 2020",
    "url": "https://nairobiassembly.go.ke/ncca/wp-content/uploads/act/2021/Nairobi-City-County-Transport-Act-2020.pdf",
    "rules": [
      "Vehicles parked contrary to the rules may be clamped or towed.",
      "Verify the notice and contact the designated transport office for release.",
      "Pay only through an officially identified channel and obtain a receipt.",
      "Recover the vehicle within the period stated on the official notice."
    ]
  },
  {
    "category": "Matatu & Boda-Boda",
    "title": "Public transport stages and safety",
    "source": "Nairobi City County Transport Act, 2020",
    "url": "https://nairobiassembly.go.ke/ncca/wp-content/uploads/act/2021/Nairobi-City-County-Transport-Act-2020.pdf",
    "rules": [
      "Public service vehicles and boda-bodas must use designated stages and routes.",
      "Operators must comply with county transport and national road safety requirements.",
      "Touting, obstruction and unauthorised passenger loading are prohibited.",
      "Passengers should report unsafe vehicles or conduct to the relevant authority."
    ]
  },
  {
    "category": "Obstruction & Double Parking",
    "title": "Obstruction and double parking",
    "source": "Nairobi City County Public Nuisance Act, 2021",
    "url": "https://nairobiassembly.go.ke/ncca/wp-content/uploads/act/2021/The-Nairobi-City-County-Public-Nuisance-Act-2021.pdf",
    "rules": [
      "Do not obstruct a road, pavement, driveway, drain or emergency route.",
      "Do not park at junctions, bus stops or loading zones contrary to signs.",
      "An authorised officer may require immediate removal of an obstruction.",
      "A vehicle may be removed where parking or obstruction endangers road users."
    ]
  },
  {
    "category": "Garbage Collection",
    "title": "Waste separation and collection",
    "source": "Nairobi City County Solid Waste Management By-Laws",
    "url": "https://nairobi.go.ke/download/city-bylaws",
    "rules": [
      "Keep domestic and trade waste in a suitable covered container.",
      "Separate recyclable waste and place hazardous or clinical waste safely.",
      "Place waste only in approved collection areas and at the notified time.",
      "Owners and occupiers must prevent unsafe or unsanitary waste storage."
    ]
  },
  {
    "category": "Illegal Dumping",
    "title": "Illegal dumping",
    "source": "Nairobi City County Solid Waste Management By-Laws",
    "url": "https://nairobi.go.ke/download/city-bylaws",
    "rules": [
      "Do not dump waste on roadsides, drains, rivers or vacant land.",
      "Use an approved disposal facility or licensed waste service.",
      "Report dumping with the location and time where possible.",
      "Burning waste or disturbing an authorised disposal site is prohibited."
    ]
  },
  {
    "category": "Drainage & Riverbanks",
    "title": "Drainage and riparian land",
    "source": "Nairobi City County Public Nuisance Act, 2021",
    "url": "https://nairobiassembly.go.ke/ncca/wp-content/uploads/act/2021/The-Nairobi-City-County-Public-Nuisance-Act-2021.pdf",
    "rules": [
      "Do not deposit soil, refuse or building material in drains or waterways.",
      "Keep drainage paths clear and obtain approval before work near riparian land.",
      "Report blocked drains or dumping to the County.",
      "Unauthorised obstruction may create liability for damage or flooding."
    ]
  },
  {
    "category": "Tree Felling Permits",
    "title": "Tree felling and green spaces",
    "source": "Nairobi City County Environmental By-Laws",
    "url": "https://nairobi.go.ke/download/city-bylaws",
    "rules": [
      "Obtain the required County permission before cutting mature or protected trees.",
      "Provide the safety, arborist or replanting information requested.",
      "Unauthorised felling may attract enforcement and restoration requirements.",
      "Contact the County environment office before work affecting public green space."
    ]
  },
  {
    "category": "Noise Pollution",
    "title": "Noise and public peace",
    "source": "Nairobi City County Public Nuisance Act, 2021",
    "url": "https://nairobiassembly.go.ke/ncca/wp-content/uploads/act/2021/The-Nairobi-City-County-Public-Nuisance-Act-2021.pdf",
    "rules": [
      "Avoid unreasonable or excessive noise that disturbs others.",
      "Events and amplified sound may require County approval and conditions.",
      "Observe approved operating hours and noise limits.",
      "Making loud noise on streets or in public places is an offence."
    ]
  },
  {
    "category": "Food Handler Certificates",
    "title": "Food handler and hygiene requirements",
    "source": "Nairobi City County Public Health By-Laws",
    "url": "https://nairobi.go.ke/download/city-bylaws",
    "rules": [
      "Food handlers may require medical screening and a valid county certificate.",
      "Food premises must meet cleanliness, storage and water-supply requirements.",
      "Cooperate with public-health inspections and keep certificates available.",
      "Operate only in premises approved for the intended food activity."
    ]
  },
  {
    "category": "Pet Licensing",
    "title": "Pet licensing and responsible ownership",
    "source": "Nairobi City County Public Nuisance Act, 2021",
    "url": "https://nairobiassembly.go.ke/ncca/wp-content/uploads/act/2021/The-Nairobi-City-County-Public-Nuisance-Act-2021.pdf",
    "rules": [
      "Register or licence pets where required by the County.",
      "Keep animals under control and prevent dangerous or unsanitary conditions.",
      "Clean pet waste promptly and maintain vaccination records.",
      "Do not allow an animal to cause nuisance or endanger other people."
    ]
  },
  {
    "category": "Public Sanitation",
    "title": "Public sanitation and premises hygiene",
    "source": "Nairobi City County Public Health By-Laws",
    "url": "https://nairobi.go.ke/download/city-bylaws",
    "rules": [
      "Premises must be free from harmful waste and unsanitary conditions.",
      "Owners and occupiers must maintain toilets, drains and waste storage.",
      "Failure to remedy a notice may lead to inspection or enforcement.",
      "Report unsafe water, blocked sewers or severe unsanitary conditions."
    ]
  },
  {
    "category": "County Emergency Lines",
    "title": "Emergency and disaster contacts",
    "source": "Nairobi County emergency services",
    "url": "https://nairobi.go.ke",
    "rules": [
      "Call 999 or 112 for immediate police, fire or medical emergencies.",
      "Use the Nairobi County official service channels for county emergencies.",
      "Provide the exact location and nature of the incident.",
      "Do not share official emergency numbers as a payment channel."
    ]
  },
  {
    "category": "Single Business Permit",
    "title": "Trade and business permits",
    "source": "Nairobi City County Trade Licensing Act, 2019",
    "url": "https://nairobiassembly.go.ke/ncca/wp-content/uploads/act/2019/Nairobi-City-County-Trade-Licensing-Act-2019-.pdf",
    "rules": [
      "A person operating a business at premises in Nairobi must obtain the required trade licence.",
      "Unlicensed operation is an offence and may attract a fine or imprisonment.",
      "Renew the licence and keep it valid for the duration of operation.",
      "The licence depends on business type, premises and approved land use."
    ]
  },
  {
    "category": "Liquor Licensing",
    "title": "Liquor premises licence",
    "source": "Nairobi City County licensing framework",
    "url": "https://nairobi.go.ke/nairobi-city-county-acts",
    "rules": [
      "Liquor premises require the relevant licence and an approved operating location.",
      "Comply with operating hours, zoning, public safety and licence conditions.",
      "Do not sell to prohibited persons or operate after licence expiry.",
      "Confirm current fees and requirements through the County licensing office."
    ]
  },
  {
    "category": "Outdoor Signage",
    "title": "Outdoor signage and advertisements",
    "source": "Nairobi City County outdoor advertising by-laws",
    "url": "https://nairobi.go.ke/download/city-bylaws",
    "rules": [
      "Outdoor advertisements require County approval and a licence.",
      "Keep signs structurally safe, maintained and clear of traffic sight-lines.",
      "Unauthorised signs may be removed and recovery costs imposed.",
      "Check structural, road safety and zoning conditions before installation."
    ]
  },
  {
    "category": "Fire Safety Inspections",
    "title": "Fire safety and inspection",
    "source": "Nairobi County public safety regulations",
    "url": "https://nairobi.go.ke",
    "rules": [
      "Maintain approved extinguishers, exits, alarms and fire-separation measures.",
      "Keep access routes and hydrants clear for emergency vehicles.",
      "Cooperate with inspections and remedy compliance notices promptly.",
      "Occupancy and premises conditions must match the approved fire-safety plan."
    ]
  },
  {
    "category": "Building Plan Approval",
    "title": "Building plan approval",
    "source": "Nairobi City County planning framework",
    "url": "https://nairobiassembly.go.ke/ncca/wp-content/uploads/act/2025/The-Nairobi-City-County-Regularization-of-Unauthorized-Developments-Act-2025.pdf",
    "rules": [
      "Approved plans are required before construction or significant alteration.",
      "Submit drawings, ownership documents and professional approvals.",
      "Do not rely on a previous approval for a new or changed development.",
      "Construction must remain consistent with approved plans and conditions."
    ]
  },
  {
    "category": "Occupation Certificates",
    "title": "Occupation and completion certificates",
    "source": "Nairobi City County planning framework",
    "url": "https://nairobiassembly.go.ke/ncca/wp-content/uploads/act/2025/The-Nairobi-City-County-Regularization-of-Unauthorized-Developments-Act-2025.pdf",
    "rules": [
      "Obtain completion and occupation clearance before use where required.",
      "Inspection may cover structure, fire safety, sanitation and approved use.",
      "Keep the certificate and approved drawings with property records.",
      "Occupy or operate only in accordance with the approved use."
    ]
  },
  {
    "category": "Change of User",
    "title": "Change of building use",
    "source": "Nairobi City County planning framework",
    "url": "https://nairobiassembly.go.ke/ncca/wp-content/uploads/act/2025/The-Nairobi-City-County-Regularization-of-Unauthorized-Developments-Act-2025.pdf",
    "rules": [
      "Changing residential use to commercial or another use may require planning approval.",
      "Check zoning, parking, environmental and public-health requirements.",
      "Approval conditions must remain in force throughout the use.",
      "Do not begin the new use before the required approval is issued."
    ]
  },
  {
    "category": "Demolition & Safety",
    "title": "Demolition and unsafe structures",
    "source": "Nairobi City County planning framework",
    "url": "https://nairobiassembly.go.ke/ncca/wp-content/uploads/act/2025/The-Nairobi-City-County-Regularization-of-Unauthorized-Developments-Act-2025.pdf",
    "rules": [
      "Unsafe buildings may require inspection and a compliance or vacation notice.",
      "Demolition must use approved methods and protect neighbouring properties.",
      "Report a dangerous structure through the County planning office.",
      "Unauthorised demolition or alteration may attract enforcement action."
    ]
  },
  {
    "category": "Payments & Land Rates",
    "title": "County payments and land rates",
    "source": "Nairobi County Finance and Revenue Services",
    "url": "https://nairobi.go.ke/nairobi-city-county-acts",
    "rules": [
      "Verify the bill, account number and amount before payment.",
      "Use official Nairobi County or eCitizen payment channels.",
      "Keep the payment reference and receipt for reconciliation or disputes.",
      "Land rates and building-related charges may have separate accounts or due dates."
    ]
  }
]'::jsonb;
  item jsonb;
  selected_document_id uuid;
  rule_record record;
BEGIN
  FOR item IN SELECT jsonb_array_elements(seed)
  LOOP
    selected_document_id := NULL;

    INSERT INTO public.bylaw_documents (county_id, title, source_url, status)
    SELECT '047', item->>'source', item->>'url', 'needs_review'
    WHERE NOT EXISTS (
      SELECT 1
      FROM public.bylaw_documents
      WHERE county_id = '047'
        AND title = item->>'source'
        AND source_url = item->>'url'
    )
    RETURNING id INTO selected_document_id;

    IF selected_document_id IS NULL THEN
      SELECT id INTO selected_document_id
      FROM public.bylaw_documents
      WHERE county_id = '047'
        AND title = item->>'source'
        AND source_url = item->>'url'
      ORDER BY created_at DESC
      LIMIT 1;
    END IF;

    FOR rule_record IN
      SELECT value, ordinality
      FROM jsonb_array_elements_text(item->'rules') WITH ORDINALITY
    LOOP
      INSERT INTO public.provisions (
        document_id,
        section_ref,
        title,
        original_text,
        summary,
        category,
        sort_order
      )
      SELECT
        selected_document_id,
        NULL,
        (item->>'category') || ' - Summary ' || rule_record.ordinality,
        NULL,
        rule_record.value,
        item->>'category',
        rule_record.ordinality - 1
      WHERE NOT EXISTS (
        SELECT 1
        FROM public.provisions
        WHERE document_id = selected_document_id
          AND category = item->>'category'
          AND sort_order = rule_record.ordinality - 1
      );
    END LOOP;
  END LOOP;
END
$import$;

SELECT status, count(*) AS document_count
FROM public.bylaw_documents
WHERE county_id = '047'
GROUP BY status
ORDER BY status;
