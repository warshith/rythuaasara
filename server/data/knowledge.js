// Crop knowledge base for RythuAasara.
// This is the single source of truth for crops, diseases and pests.
// Treatment / prevention text shown to farmers always comes from here (not from the AI),
// so it can be reviewed and edited by an agriculture expert.
//
// To edit: change the text below. Every text field has an English (en) and Telugu (te) version.
// Doses are typical label doses - farmers must always read the product label and
// confirm with the local agriculture officer / Rythu Bharosa Kendra.

const crops = [
  {
    key: 'paddy',
    name: { en: 'Paddy (Rice)', te: 'వరి' },
    blurb: {
      en: 'Main staple of Andhra Pradesh and Telangana. Grown in Kharif (June–July sowing) and Rabi (Nov–Dec).',
      te: 'ఆంధ్రప్రదేశ్, తెలంగాణలో ప్రధాన పంట. ఖరీఫ్ (జూన్–జూలై), రబీ (నవంబర్–డిసెంబర్) కాలాల్లో సాగు చేస్తారు.',
    },
    problems: ['leaf_blast', 'brown_planthopper'],
  },
  {
    key: 'chilli',
    name: { en: 'Chilli', te: 'మిరప (మిర్చి)' },
    blurb: {
      en: 'High-value crop, very sensitive to leaf-curl complex, fruit rot and sucking pests.',
      te: 'అధిక ఆదాయం ఇచ్చే పంట. ఆకు ముడత, కాయ కుళ్ళు, రసం పీల్చే పురుగులకు చాలా సున్నితం.',
    },
    problems: ['bacterial_leaf_blight', 'leaf_curl_virus', 'anthracnose', 'thrips_mites'],
  },
  {
    key: 'cotton',
    name: { en: 'Cotton', te: 'పత్తి' },
    blurb: {
      en: 'Sown June–July, picked October–January. Watch for sucking pests early and bollworms late.',
      te: 'జూన్–జూలైలో విత్తి అక్టోబర్–జనవరిలో ఏరతారు. మొదట రసం పీల్చే పురుగులు, తర్వాత కాయతొలుచు పురుగులపై నిఘా ఉంచండి.',
    },
    problems: ['leaf_spot', 'pink_bollworm', 'whitefly'],
  },
  {
    key: 'tomato',
    name: { en: 'Tomato', te: 'టమాటా' },
    blurb: {
      en: 'Grown almost year-round. Blights follow wet, humid spells; leaf curl follows whitefly.',
      te: 'దాదాపు ఏడాది పొడవునా పండిస్తారు. తేమ, వర్షాల తర్వాత మాడు తెగుళ్లు; తెల్లదోమ వల్ల ఆకు ముడత వస్తాయి.',
    },
    problems: ['early_blight', 'late_blight', 'tylcv'],
  },
];

const problems = {
  // ---------------------------------------------------------------- PADDY
  leaf_blast: {
    crop: 'paddy',
    type: 'disease',
    name: { en: 'Leaf Blast', te: 'అగ్గి తెగులు (లీఫ్ బ్లాస్ట్)' },
    short: {
      en: 'Diamond-shaped spots on leaves',
      te: 'ఆకులపై వజ్రాకారపు మచ్చలు',
    },
    visual:
      'Spindle/diamond/eye-shaped lesions on rice leaves with grey-white centre and brown to reddish margin; lesions may merge and dry the leaf; neck blast shows blackened neck of the panicle.',
    symptoms: {
      en: [
        'Diamond- or eye-shaped spots on the leaves with a grey-white centre and a brown edge.',
        'Spots join together and the leaf dries up. In severe cases the neck of the panicle turns black and breaks (neck blast).',
      ],
      te: [
        'ఆకులపై కంటి ఆకారంలో లేదా వజ్రాకారంలో మచ్చలు ఏర్పడతాయి; మధ్యలో బూడిద-తెలుపు రంగు, అంచున గోధుమ రంగు ఉంటుంది.',
        'మచ్చలు కలిసిపోయి ఆకులు ఎండిపోతాయి. తీవ్రమైతే వెన్ను మెడ నల్లబడి విరిగిపోతుంది (మెడ అగ్గి తెగులు).',
      ],
    },
    causes: {
      en: [
        'A fungus (Magnaporthe oryzae).',
        'Spreads fast in cool nights, high humidity, drizzle, heavy dew and when too much nitrogen fertiliser is applied.',
      ],
      te: [
        'శిలీంధ్రం (Magnaporthe oryzae) వల్ల వస్తుంది.',
        'చల్లని రాత్రులు, ఎక్కువ తేమ, చినుకులు, మంచు, నత్రజని ఎరువు ఎక్కువగా వేయడం వల్ల త్వరగా వ్యాపిస్తుంది.',
      ],
    },
    treatment: {
      en: [
        'At the first spots, spray tricyclazole 75% WP at 0.6 g per litre of water (or isoprothiolane 40% EC at 1.5 ml per litre).',
        'If the weather stays humid, repeat after 10–12 days. Spray once more when about half of the panicles have come out, to protect against neck blast.',
        'Stop applying nitrogen fertiliser until the disease settles.',
      ],
      te: [
        'మచ్చలు కనిపించగానే లీటరు నీటికి ట్రైసైక్లజోల్ 75% WP 0.6 గ్రా. (లేదా ఐసోప్రోథియోలేన్ 40% EC 1.5 మి.లీ.) కలిపి పిచికారీ చేయండి.',
        'వాతావరణం తేమగా ఉంటే 10–12 రోజుల తర్వాత మళ్లీ పిచికారీ చేయండి. సుమారు సగం వెన్నులు బయటకు వచ్చినప్పుడు మరోసారి చేస్తే మెడ అగ్గి తెగులు రాదు.',
        'తెగులు తగ్గే వరకు నత్రజని ఎరువు వేయడం ఆపండి.',
      ],
    },
    prevention: {
      en: [
        'Choose blast-tolerant varieties and treat seed with a fungicide before sowing.',
        'Apply nitrogen in 3–4 small splits instead of one heavy dose.',
        'Remove weeds on the bunds and leftover straw from the last crop.',
        'Walk the field every few days in cloudy, humid weather and look at the leaves.',
      ],
      te: [
        'తెగులును తట్టుకునే రకాలను ఎంచుకోండి; విత్తనాన్ని శిలీంద్రనాశినితో శుద్ధి చేసి విత్తండి.',
        'నత్రజని ఎరువును ఒకేసారి కాకుండా 3–4 విడతలుగా వేయండి.',
        'గట్లపై కలుపు మొక్కలను, గత పంట గడ్డి అవశేషాలను తొలగించండి.',
        'మబ్బుగా, తేమగా ఉన్న రోజుల్లో పొలాన్ని తరచుగా తిరిగి ఆకులను పరిశీలించండి.',
      ],
    },
    keywords: {
      en: ['blast', 'diamond', 'spot', 'spots', 'eye shaped', 'neck', 'burnt leaf', 'agni'],
      te: ['అగ్గి', 'మచ్చ', 'మచ్చలు', 'వజ్ర', 'బ్లాస్ట్', 'మెడ', 'కాలినట్లు'],
    },
  },

  brown_planthopper: {
    crop: 'paddy',
    type: 'pest',
    name: { en: 'Brown Planthopper', te: 'సుడిదోమ (బ్రౌన్ ప్లాంట్‌హాపర్)' },
    short: {
      en: 'Hopper burn – patches of plants dry up',
      te: 'పొలంలో మాడిపోయిన పాచెస్ (హాపర్ బర్న్)',
    },
    visual:
      'Small brown insects (planthoppers) clustered at the base of rice tillers near the water line; circular patches of yellow-brown dried plants (hopper burn); sooty mould at the base.',
    symptoms: {
      en: [
        'Small brown insects (2–4 mm) crowd at the base of the plants, just above the water.',
        'Circular patches of plants turn yellow, then brown and dry as if burnt (hopper burn). Black sooty mould may grow on the base.',
      ],
      te: [
        'నీటికి కొద్దిగా పైన మొక్కల మొదళ్ల వద్ద చిన్న గోధుమ రంగు పురుగులు (2–4 మి.మీ.) గుంపులుగా ఉంటాయి.',
        'పొలంలో గుండ్రంగా మొక్కలు పసుపు రంగులోకి మారి, తర్వాత కాలినట్లు ఎండిపోతాయి (హాపర్ బర్న్). మొదళ్లపై నల్లని బూజు కూడా రావచ్చు.',
      ],
    },
    causes: {
      en: [
        'Insects suck sap from the stem base. Numbers explode in warm, humid weather.',
        'Too much nitrogen, very dense planting, standing water and repeated sprays of strong insecticides (which kill natural enemies) make it worse.',
      ],
      te: [
        'పురుగులు కాండం మొదలులో రసం పీలుస్తాయి. వెచ్చని, తేమ వాతావరణంలో వీటి సంఖ్య వేగంగా పెరుగుతుంది.',
        'నత్రజని ఎక్కువ వేయడం, దగ్గర దగ్గరగా నాటడం, నీరు నిలవడం, బలమైన పురుగుమందులను పదే పదే చల్లడం (మిత్రపురుగులు చనిపోతాయి) వల్ల సమస్య పెరుగుతుంది.',
      ],
    },
    treatment: {
      en: [
        'If you count about 10–15 hoppers per hill, spray pymetrozine 50% WG at 0.3 g per litre or buprofezin 25% SC at 1.6 ml per litre.',
        'Aim the spray at the base of the plants, not the top. Drain the field for 3–4 days before spraying if you can.',
        'Do not use synthetic pyrethroids – they kill the natural enemies and the pest comes back stronger.',
      ],
      te: [
        'ఒక దుబ్బుకు 10–15 దోమలు కనిపిస్తే లీటరు నీటికి పైమెట్రోజిన్ 50% WG 0.3 గ్రా. లేదా బుప్రోఫెజిన్ 25% SC 1.6 మి.లీ. కలిపి పిచికారీ చేయండి.',
        'పిచికారీ మొక్కల పైభాగంపై కాకుండా మొదళ్ల వద్దకు చేయండి. వీలైతే పిచికారీకి ముందు 3–4 రోజులు పొలంలో నీటిని తీసివేయండి.',
        'సింథటిక్ పైరిత్రాయిడ్ మందులు వాడకండి – మిత్రపురుగులు చనిపోయి దోమ మరింత పెరుగుతుంది.',
      ],
    },
    prevention: {
      en: [
        'Avoid heavy nitrogen and very close planting. Leave a path (about 30 cm) every 8–10 rows so air and light can reach the base.',
        'Use tolerant varieties – ask your agriculture officer which ones suit your area.',
        'Alternate wetting and drying instead of keeping water standing all the time.',
        'Check the base of the plants every week from tillering onward. Spiders and mirid bugs in the field are helpers – protect them.',
      ],
      te: [
        'నత్రజని ఎక్కువ వేయకండి, దగ్గరగా నాటకండి. గాలి, వెలుతురు మొదళ్లకు చేరేలా ప్రతి 8–10 వరుసలకు ఒక కాలిబాట (సుమారు 30 సెం.మీ.) వదలండి.',
        'తట్టుకునే రకాలను వాడండి – మీ ప్రాంతానికి ఏవి సరిపోతాయో వ్యవసాయ అధికారిని అడగండి.',
        'నీరు ఎప్పుడూ నిలవ ఉంచకుండా తడి–ఆరబెట్టడం పద్ధతి పాటించండి.',
        'పిలక దశ నుంచి ప్రతి వారం మొదళ్లను పరిశీలించండి. పొలంలో ఉండే సాలీళ్లు, మిరిడ్ పురుగులు మిత్ర పురుగులు – వాటిని కాపాడండి.',
      ],
    },
    keywords: {
      en: ['hopper', 'planthopper', 'hopper burn', 'burnt patch', 'drying patch', 'insects at base', 'circular patch', 'sooty'],
      te: ['సుడిదోమ', 'దోమ', 'మాడి', 'మాడిపోయ', 'ఎండిపోయ', 'పాచెస్', 'గుండ్రంగా', 'మొదళ్ల'],
    },
  },

  // ---------------------------------------------------------------- CHILLI
  bacterial_leaf_blight: {
    crop: 'chilli',
    type: 'disease',
    name: { en: 'Bacterial Leaf Blight', te: 'బాక్టీరియా ఆకు మాడు తెగులు' },
    short: {
      en: 'Yellowing and damage around leaf tips',
      te: 'ఆకు కొనల వద్ద పసుపు రంగు, మాడిపోవడం',
    },
    visual:
      'Chilli leaves with small water-soaked spots turning brown with yellow halo, yellowing and browning starting at leaf tips and margins, leaf drop; angular lesions limited by veins.',
    symptoms: {
      en: [
        'Small, water-soaked spots that turn brown with a yellow ring around them.',
        'Leaf tips and edges turn yellow, then brown and dry. Badly hit leaves drop off, and the plant becomes thin and weak.',
      ],
      te: [
        'చిన్న, నీటిలో నానినట్లు ఉండే మచ్చలు గోధుమ రంగులోకి మారి చుట్టూ పసుపు వలయం ఏర్పడుతుంది.',
        'ఆకు కొనలు, అంచులు పసుపు రంగులోకి మారి, తర్వాత గోధుమ రంగులో ఎండిపోతాయి. ఎక్కువగా దెబ్బతిన్న ఆకులు రాలిపోయి మొక్క బలహీనపడుతుంది.',
      ],
    },
    causes: {
      en: [
        'A bacterium (Xanthomonas) that lives on seed and old crop residue.',
        'Spreads by rain splash, wet leaves, irrigation water and tools when the weather is warm and humid.',
      ],
      te: [
        'విత్తనంపై, పాత పంట అవశేషాలపై ఉండే బాక్టీరియా (Xanthomonas) వల్ల వస్తుంది.',
        'వెచ్చని, తేమ వాతావరణంలో వర్షపు చినుకులు, తడి ఆకులు, నీటి పారుదల, పనిముట్ల ద్వారా వ్యాపిస్తుంది.',
      ],
    },
    treatment: {
      en: [
        'Remove and burn badly affected leaves and plants. Do not work in the field when plants are wet.',
        'Spray copper oxychloride 3 g per litre mixed with streptocycline 0.1 g per litre. Repeat after 10 days if it keeps spreading.',
        'Avoid sprinkler or overhead watering; use furrow or drip.',
      ],
      te: [
        'ఎక్కువగా దెబ్బతిన్న ఆకులను, మొక్కలను తీసి కాల్చివేయండి. మొక్కలు తడిగా ఉన్నప్పుడు పొలంలో పని చేయకండి.',
        'లీటరు నీటికి కాపర్ ఆక్సీక్లోరైడ్ 3 గ్రా. తో స్ట్రెప్టోసైక్లిన్ 0.1 గ్రా. కలిపి పిచికారీ చేయండి. వ్యాపిస్తూ ఉంటే 10 రోజుల తర్వాత మళ్లీ చేయండి.',
        'పైనుంచి చిలకరించే నీటి పారుదల వద్దు; కాలువ లేదా డ్రిప్ పద్ధతి వాడండి.',
      ],
    },
    prevention: {
      en: [
        'Use disease-free seed or treat seed before sowing.',
        'Rotate with a non-solanaceous crop (not tomato, brinjal or potato) for at least a season.',
        'Keep the field free of weeds and old plant residue; clean tools between plots.',
        'Give enough plant spacing so leaves dry quickly after rain.',
      ],
      te: [
        'తెగులు లేని విత్తనం వాడండి లేదా విత్తే ముందు శుద్ధి చేయండి.',
        'కనీసం ఒక సీజన్ టమాటా, వంకాయ, బంగాళాదుంప కాని పంటతో పంట మార్పిడి చేయండి.',
        'పొలంలో కలుపు, పాత పంట అవశేషాలు లేకుండా చూడండి; పనిముట్లను శుభ్రం చేసి వాడండి.',
        'వర్షం తర్వాత ఆకులు త్వరగా ఆరేలా మొక్కల మధ్య తగినంత దూరం ఉంచండి.',
      ],
    },
    keywords: {
      en: ['yellow', 'yellowing', 'tip', 'tips', 'leaf tip', 'edge', 'blight', 'leaf drop', 'bacterial'],
      te: ['పసుపు', 'కొన', 'కొనలు', 'అంచు', 'మాడు', 'రాలిపోవ', 'బాక్టీరియా'],
    },
  },

  leaf_curl_virus: {
    crop: 'chilli',
    type: 'disease',
    name: { en: 'Leaf Curl Virus', te: 'ఆకు ముడత వైరస్ (లీఫ్ కర్ల్)' },
    short: {
      en: 'Leaves curl upwards, plant stunted',
      te: 'ఆకులు పైకి ముడుచుకుపోవడం',
    },
    visual:
      'Chilli plant with leaves curled upward and inward, small thickened leathery leaves, stunted bushy growth, few flowers and fruits; whiteflies may be on the underside of leaves.',
    symptoms: {
      en: [
        'Leaves curl upwards and inwards, become small, thick and leathery. Veins may look thickened.',
        'The plant stays short and bushy and gives very few flowers and fruits. Early infection can ruin the whole crop.',
      ],
      te: [
        'ఆకులు పైకి, లోపలికి ముడుచుకుని చిన్నగా, మందంగా, గట్టిగా అవుతాయి. ఈనెలు మందంగా కనిపించవచ్చు.',
        'మొక్క పొట్టిగా, గుబురుగా ఉండి పూతా కాయలు చాలా తక్కువగా వస్తాయి. చిన్న వయసులోనే సోకితే పంట మొత్తం దెబ్బతింటుంది.',
      ],
    },
    causes: {
      en: [
        'A virus complex carried from plant to plant by whiteflies.',
        'Hot, dry weather increases whiteflies. Infected seedlings and weeds around the field carry the virus.',
        'Note: if leaves curl downwards and look bronze or shiny, mites or thrips are more likely the cause.',
      ],
      te: [
        'తెల్లదోమల ద్వారా ఒక మొక్క నుంచి మరొక మొక్కకు వ్యాపించే వైరస్ వల్ల వస్తుంది.',
        'వేడి, పొడి వాతావరణంలో తెల్లదోమ పెరుగుతుంది. సోకిన నారు, పొలం చుట్టూ ఉన్న కలుపు మొక్కలు వైరస్‌ను మోస్తాయి.',
        'గమనిక: ఆకులు కిందికి ముడుచుకుని, కంచు రంగులో లేదా మెరుస్తూ ఉంటే నల్లి లేదా తామర పురుగులు కారణం కావచ్చు.',
      ],
    },
    treatment: {
      en: [
        'There is no cure for a virus-infected plant. Pull out and destroy badly infected plants early so they do not infect others.',
        'Control whiteflies: hang yellow sticky traps (about 10 per acre) and spray neem oil 5 ml per litre. If numbers stay high, use a recommended insecticide such as imidacloprid 17.8% SL at 0.3 ml per litre as per the label.',
        'Spray in the morning or evening and cover the underside of the leaves.',
      ],
      te: [
        'వైరస్ సోకిన మొక్కకు మందు లేదు. ఎక్కువగా సోకిన మొక్కలను ముందే పీకి నాశనం చేయండి, లేకపోతే ఇతర మొక్కలకు వ్యాపిస్తుంది.',
        'తెల్లదోమను అదుపు చేయండి: ఎకరాకు సుమారు 10 పసుపు రంగు జిగురు అట్టలు పెట్టండి, లీటరు నీటికి వేప నూనె 5 మి.లీ. పిచికారీ చేయండి. సంఖ్య తగ్గకపోతే లేబుల్ ప్రకారం ఇమిడాక్లోప్రిడ్ 17.8% SL లీటరుకు 0.3 మి.లీ. వంటి సిఫారసు చేసిన మందు వాడండి.',
        'ఉదయం లేదా సాయంత్రం పిచికారీ చేయండి; ఆకుల అడుగు భాగం తడిసేలా చూడండి.',
      ],
    },
    prevention: {
      en: [
        'Raise nursery seedlings under a fine insect-proof net (40–50 mesh) and plant only healthy seedlings.',
        'Grow 2–3 rows of maize or sorghum around the field as a barrier crop.',
        'Remove weeds around the plot – they shelter whiteflies and virus.',
        'Reflective (silver) mulch keeps whiteflies away from young plants.',
      ],
      te: [
        'నారును సన్నని కీటక నిరోధక వలలో (40–50 మెష్) పెంచండి; ఆరోగ్యమైన నారునే నాటండి.',
        'పొలం చుట్టూ 2–3 వరుసలు మొక్కజొన్న లేదా జొన్న అడ్డుకట్ట పంటగా వేయండి.',
        'పొలం చుట్టూ కలుపు మొక్కలను తొలగించండి – అవి తెల్లదోమకు, వైరస్‌కు ఆశ్రయం ఇస్తాయి.',
        'వెండి రంగు ప్లాస్టిక్ మల్చింగ్ చిన్న మొక్కల వద్దకు తెల్లదోమ రాకుండా చేస్తుంది.',
      ],
    },
    keywords: {
      en: ['curl', 'curling', 'curled', 'upward', 'stunted', 'small leaves', 'whitefly', 'virus', 'few flowers'],
      te: ['ముడత', 'ముడుచు', 'ముడుచుకు', 'వైరస్', 'పొట్టిగా', 'చిన్న ఆకులు', 'తెల్లదోమ'],
    },
  },

  anthracnose: {
    crop: 'chilli',
    type: 'disease',
    name: { en: 'Anthracnose / Fruit Rot', te: 'కాయ కుళ్ళు తెగులు (ఆంత్రాక్నోస్)' },
    short: {
      en: 'Black, sunken spots on fruits',
      te: 'కాయలపై నల్లని, లోపలికి నొక్కుకున్న మచ్చలు',
    },
    visual:
      'Chilli fruits with circular sunken dark brown to black lesions, often with concentric rings and orange-pink spore masses; fruits shrivel and turn straw-coloured; dieback of twigs.',
    symptoms: {
      en: [
        'Round, sunken, dark brown to black spots on ripe or ripening fruits, often with rings and small orange-pink dots in the middle.',
        'Fruits shrivel and turn straw-coloured and light. Twigs can dry from the tip downward (dieback).',
      ],
      te: [
        'పండుతున్న లేదా పండిన కాయలపై గుండ్రని, లోపలికి నొక్కుకున్న ముదురు గోధుమ నుంచి నలుపు రంగు మచ్చలు ఏర్పడతాయి; మధ్యలో వలయాలు, చిన్న నారింజ-గులాబీ చుక్కలు ఉండవచ్చు.',
        'కాయలు ముడతలు పడి, గడ్డి రంగులోకి మారి తేలికైపోతాయి. కొమ్మలు చివర నుంచి కిందికి ఎండిపోవచ్చు (డైబ్యాక్).',
      ],
    },
    causes: {
      en: [
        'A fungus (Colletotrichum) carried on seed and old crop residue.',
        'Warm weather with rain, fog or high humidity spreads it quickly, especially in ripe fruits.',
      ],
      te: [
        'విత్తనం, పాత పంట అవశేషాల ద్వారా వచ్చే శిలీంధ్రం (Colletotrichum) వల్ల వస్తుంది.',
        'వెచ్చని వాతావరణంలో వర్షం, పొగమంచు, ఎక్కువ తేమ ఉన్నప్పుడు, ముఖ్యంగా పండిన కాయలపై త్వరగా వ్యాపిస్తుంది.',
      ],
    },
    treatment: {
      en: [
        'Pick and destroy rotten fruits and dried twigs – do not leave them in the field.',
        'Spray mancozeb 2.5 g per litre, followed by carbendazim 1 g per litre or propiconazole 1 ml per litre after 10–12 days. Do not use the same fungicide every time.',
        'Spray before expected rain, as protection, during fruiting.',
      ],
      te: [
        'కుళ్ళిన కాయలను, ఎండిన కొమ్మలను ఏరి నాశనం చేయండి – పొలంలో వదలకండి.',
        'లీటరు నీటికి మాంకోజెబ్ 2.5 గ్రా. పిచికారీ చేసి, 10–12 రోజుల తర్వాత కార్బెండజిమ్ 1 గ్రా. లేదా ప్రొపికొనజోల్ 1 మి.లీ. చల్లండి. ప్రతిసారీ ఒకే మందు వాడకండి.',
        'కాయలు కాసే సమయంలో వర్షం రాబోతుందంటే ముందే రక్షణగా పిచికారీ చేయండి.',
      ],
    },
    prevention: {
      en: [
        'Use healthy seed; treat seed with thiram 3 g or carbendazim 2 g per kg before sowing.',
        'Rotate chilli with cereals; do not grow chilli after chilli in the same plot.',
        'Harvest ripe fruits on time and dry them quickly on a clean surface.',
        'Avoid overcrowding and heavy nitrogen – plants should dry quickly after rain.',
      ],
      te: [
        'ఆరోగ్యమైన విత్తనం వాడండి; విత్తే ముందు కిలో విత్తనానికి థైరమ్ 3 గ్రా. లేదా కార్బెండజిమ్ 2 గ్రా. తో శుద్ధి చేయండి.',
        'మిరప తర్వాత ఏకధాన్య పంటలతో పంట మార్పిడి చేయండి; ఒకే పొలంలో మిరప తర్వాత మిరప వేయకండి.',
        'పండిన కాయలను సమయానికి కోసి శుభ్రమైన చోట త్వరగా ఆరబెట్టండి.',
        'మొక్కలు మరీ దగ్గరగా, నత్రజని ఎక్కువగా వద్దు – వర్షం తర్వాత త్వరగా ఆరాలి.',
      ],
    },
    keywords: {
      en: ['fruit rot', 'rot', 'black spot', 'sunken', 'fruit', 'anthracnose', 'dieback', 'ripe fruit'],
      te: ['కాయ', 'కాయలు', 'కుళ్ళు', 'నల్ల', 'నల్లని', 'కాయ కుళ్ళు', 'ఎండిన కాయ'],
    },
  },

  thrips_mites: {
    crop: 'chilli',
    type: 'pest',
    name: { en: 'Thrips and Mites', te: 'తామర పురుగులు, ఎర్రనల్లి (త్రిప్స్, మైట్స్)' },
    short: {
      en: 'Pest damage: curling, silvery streaks, bronzing',
      te: 'పురుగు నష్టం: ముడత, వెండి గీతలు, కంచు రంగు',
    },
    visual:
      'Chilli leaves with edges curled upward (thrips) or downward and narrow, bronzed, shiny, leathery (mites); silvery scarring streaks on leaves; tiny slender insects or mites on underside; flower and bud drop.',
    symptoms: {
      en: [
        'Thrips: leaf edges curl upward, silvery or whitish streaks and scars on the leaves, flowers and buds drop.',
        'Mites: leaves turn narrow, curl downward, look shiny, bronze and leathery; growth tips become stunted. Both pests are tiny – a hand lens helps.',
      ],
      te: [
        'తామర పురుగులు: ఆకుల అంచులు పైకి ముడుచుకుంటాయి, ఆకులపై వెండి లేదా తెల్లని గీతలు, మచ్చలు కనిపిస్తాయి; పూత, మొగ్గలు రాలిపోతాయి.',
        'నల్లి: ఆకులు సన్నగా మారి కిందికి ముడుచుకుని, మెరుస్తూ, కంచు రంగులో, గట్టిగా అవుతాయి; చివర్లు ఎదగవు. రెండూ చాలా చిన్నవి – భూతద్దం ఉపయోగపడుతుంది.',
      ],
    },
    causes: {
      en: [
        'Tiny sap-sucking pests that multiply very fast in hot, dry weather.',
        'Dusty fields, water stress and repeated sprays of strong insecticides (which kill natural enemies) make outbreaks worse.',
      ],
      te: [
        'వేడి, పొడి వాతావరణంలో చాలా వేగంగా పెరిగే రసం పీల్చే చిన్న పురుగులు.',
        'దుమ్ము, నీటి ఎద్దడి, బలమైన పురుగుమందులను పదే పదే చల్లడం (మిత్రపురుగులు చనిపోతాయి) వల్ల సమస్య పెరుగుతుంది.',
      ],
    },
    treatment: {
      en: [
        'Start with neem oil 5 ml per litre with a little soap, spraying both sides of the leaves, repeated after 5–7 days.',
        'For heavy thrips, use spinosad 45% SC at 0.3 ml per litre. For mites, use spiromesifen 22.9% SC at 1 ml per litre. Follow the label and rotate products.',
        'Hang blue sticky traps (thrips) – about 10 per acre – to track numbers.',
      ],
      te: [
        'ముందుగా లీటరు నీటికి వేప నూనె 5 మి.లీ. కొద్దిగా సబ్బుతో కలిపి ఆకుల రెండు వైపులా పిచికారీ చేయండి; 5–7 రోజుల తర్వాత మళ్లీ చేయండి.',
        'తామర పురుగులు ఎక్కువగా ఉంటే స్పినోసాడ్ 45% SC లీటరుకు 0.3 మి.లీ.; నల్లికి స్పైరోమెసిఫెన్ 22.9% SC లీటరుకు 1 మి.లీ. వాడండి. లేబుల్ ప్రకారం, మందులను మార్చి మార్చి వాడండి.',
        'సంఖ్యను గమనించడానికి ఎకరాకు సుమారు 10 నీలం రంగు జిగురు అట్టలు పెట్టండి.',
      ],
    },
    prevention: {
      en: [
        'Do not let the crop suffer water stress during hot spells; light, regular irrigation helps.',
        'Grow a barrier crop of maize or sorghum around the field.',
        'Avoid unnecessary sprays of strong insecticides that kill the helpful insects.',
        'Look under the leaves of the top shoots every week with a hand lens.',
      ],
      te: [
        'వేడి రోజుల్లో పంటకు నీటి ఎద్దడి రానివ్వకండి; తేలికగా, క్రమం తప్పకుండా నీరు పెట్టండి.',
        'పొలం చుట్టూ మొక్కజొన్న లేదా జొన్న అడ్డుకట్ట పంట వేయండి.',
        'మిత్ర పురుగులను చంపే బలమైన పురుగుమందులను అనవసరంగా చల్లకండి.',
        'ప్రతి వారం భూతద్దంతో పై కొమ్మల ఆకుల అడుగు భాగాన్ని చూడండి.',
      ],
    },
    keywords: {
      en: ['thrips', 'mites', 'mite', 'silver', 'silvery', 'bronze', 'shiny', 'tiny insects', 'flower drop'],
      te: ['తామర', 'నల్లి', 'ఎర్రనల్లి', 'వెండి', 'కంచు', 'మెరుస్తూ', 'చిన్న పురుగులు', 'పూత రాలి'],
    },
  },

  // ---------------------------------------------------------------- COTTON
  leaf_spot: {
    crop: 'cotton',
    type: 'disease',
    name: { en: 'Leaf Spot', te: 'ఆకు మచ్చ తెగులు (లీఫ్ స్పాట్)' },
    short: {
      en: 'Spots and lesions on leaves',
      te: 'ఆకులపై మచ్చలు, గాయాలు',
    },
    visual:
      'Cotton leaves with brown to grey spots, sometimes with concentric rings, or angular water-soaked lesions limited by veins turning brown; yellowing around the spots and early leaf fall.',
    symptoms: {
      en: [
        'Round to irregular brown or grey spots on leaves, sometimes with rings. Some spots are angular, limited by the veins and look water-soaked at first.',
        'Leaves yellow around the spots, dry up and fall early, so bolls open poorly.',
      ],
      te: [
        'ఆకులపై గుండ్రని లేదా క్రమరహిత గోధుమ, బూడిద రంగు మచ్చలు ఏర్పడతాయి; కొన్నింటిలో వలయాలు ఉంటాయి. కొన్ని మచ్చలు ఈనెల వరకే పరిమితమై కోణాకారంగా, మొదట నీటిలో నానినట్లు ఉంటాయి.',
        'మచ్చల చుట్టూ ఆకు పసుపు రంగులోకి మారి, ఎండిపోయి ముందే రాలిపోతుంది; దీంతో కాయలు సరిగా పగలవు.',
      ],
    },
    causes: {
      en: [
        'Fungi (such as Alternaria and Cercospora) or the bacterium that causes bacterial blight (Xanthomonas).',
        'Warm, humid, rainy weather spreads it. Potash (potassium) shortage and weak plants make the spots worse.',
      ],
      te: [
        'శిలీంధ్రాలు (ఆల్టర్నేరియా, సెర్కోస్పోరా వంటివి) లేదా బాక్టీరియల్ బ్లైట్ కలిగించే బాక్టీరియా (Xanthomonas) వల్ల వస్తుంది.',
        'వెచ్చని, తేమ, వర్షపు వాతావరణంలో వ్యాపిస్తుంది. పొటాష్ లోపం, బలహీన మొక్కలలో మచ్చలు ఎక్కువవుతాయి.',
      ],
    },
    treatment: {
      en: [
        'For fungal spots, spray mancozeb 2.5 g per litre or copper oxychloride 3 g per litre. Repeat after 12–15 days if wet weather continues.',
        'For angular, water-soaked (bacterial) spots, add streptocycline 0.1 g per litre to copper oxychloride 3 g per litre.',
        'If plants also look weak and edges redden, give a potash top-dressing as advised locally (spots can also come from nutrient shortage).',
      ],
      te: [
        'శిలీంధ్ర మచ్చలకు లీటరు నీటికి మాంకోజెబ్ 2.5 గ్రా. లేదా కాపర్ ఆక్సీక్లోరైడ్ 3 గ్రా. పిచికారీ చేయండి. వర్షాలు కొనసాగితే 12–15 రోజుల తర్వాత మళ్లీ చేయండి.',
        'కోణాకారపు, నీటిలో నానినట్లు ఉండే (బాక్టీరియా) మచ్చలకు కాపర్ ఆక్సీక్లోరైడ్ 3 గ్రా. తో పాటు స్ట్రెప్టోసైక్లిన్ 0.1 గ్రా. లీటరు నీటికి కలపండి.',
        'మొక్కలు బలహీనంగా, ఆకు అంచులు ఎర్రబడి ఉంటే స్థానిక సలహా ప్రకారం పొటాష్ ఎరువు వేయండి (పోషక లోపం వల్ల కూడా మచ్చలు రావచ్చు).',
      ],
    },
    prevention: {
      en: [
        'Use certified, treated seed of tolerant hybrids.',
        'Do not let water stand in the field; space plants so leaves dry after rain.',
        'Burn or bury old cotton stalks and fallen leaves after harvest.',
        'Give balanced fertiliser – do not overdo nitrogen and do not skip potash.',
      ],
      te: [
        'ధృవీకరించిన, శుద్ధి చేసిన, తట్టుకునే హైబ్రిడ్ విత్తనాలు వాడండి.',
        'పొలంలో నీరు నిలవకుండా చూడండి; వర్షం తర్వాత ఆకులు ఆరేలా మొక్కల మధ్య దూరం ఉంచండి.',
        'కోత తర్వాత పాత పత్తి కాండాలను, రాలిన ఆకులను కాల్చండి లేదా పూడ్చండి.',
        'సమతుల్య ఎరువులు వేయండి – నత్రజని ఎక్కువ వద్దు, పొటాష్ మానవద్దు.',
      ],
    },
    keywords: {
      en: ['spot', 'spots', 'leaf spot', 'lesion', 'brown spot', 'grey spot', 'angular', 'alternaria', 'leaf fall'],
      te: ['మచ్చ', 'మచ్చలు', 'గోధుమ మచ్చ', 'బూడిద', 'ఆకులు రాలు', 'ఆకు రాలి'],
    },
  },

  pink_bollworm: {
    crop: 'cotton',
    type: 'pest',
    name: { en: 'Pink Bollworm', te: 'గులాబీ రంగు కాయతొలుచు పురుగు (పింక్ బోల్‌వార్మ్)' },
    short: {
      en: 'Damaged bolls, rosette flowers',
      te: 'దెబ్బతిన్న కాయలు, గులాబీ పువ్వులా ముడుచుకున్న పూలు',
    },
    visual:
      'Cotton bolls with small entry holes, pink caterpillar larvae inside, damaged seeds and stained lint, rosette flowers where petals are stuck together, locules webbed together.',
    symptoms: {
      en: [
        'Flowers that do not open fully – the petals stay twisted together like a rosette.',
        'Tiny entry holes on green bolls. Inside you find small pink caterpillars, damaged seeds and stained, poor-quality lint.',
      ],
      te: [
        'పూలు పూర్తిగా విచ్చుకోవు – రేకులు గులాబీ పువ్వులా ఒకదానికొకటి అతుక్కుని ఉంటాయి.',
        'పచ్చి కాయలపై చిన్న రంధ్రాలు ఉంటాయి. లోపల చిన్న గులాబీ రంగు పురుగులు, దెబ్బతిన్న గింజలు, మరకలు పడిన నాణ్యత లేని పత్తి కనిపిస్తాయి.',
      ],
    },
    causes: {
      en: [
        'Caterpillars of a small moth that lay eggs on flower buds and bolls. The larvae feed inside, hidden from sprays.',
        'The pest carries over in leftover cotton stalks, seed and bolls from the last season; the population builds up late in the crop.',
      ],
      te: [
        'చిన్న రెక్కల పురుగు (మాత్) పూత మొగ్గలపై, కాయలపై గుడ్లు పెడుతుంది; లార్వాలు లోపల తింటాయి కాబట్టి పిచికారీ లోపలికి చేరదు.',
        'ఈ పురుగు గత సీజన్ నుంచి మిగిలిన పత్తి కాండాలు, విత్తనం, కాయలలో జీవించి ఉంటుంది; పంట చివరి దశలో సంఖ్య పెరుగుతుంది.',
      ],
    },
    treatment: {
      en: [
        'Pick and destroy rosette flowers and damaged bolls – do not leave them on the ground.',
        'Put up pheromone (PBW lure) traps from about 45 days after sowing. If the traps catch about 8 moths per trap per night for three nights in a row, spray as recommended, for example profenofos 50% EC or quinalphos 25% EC at 2 ml per litre.',
        'Spray at evening time and cover buds and bolls well. Ask your agriculture officer for current local advice as resistance to some products is common.',
      ],
      te: [
        'గులాబీ పువ్వులా ముడుచుకున్న పూలను, దెబ్బతిన్న కాయలను ఏరి నాశనం చేయండి – నేలపై వదలకండి.',
        'విత్తిన సుమారు 45 రోజుల నుంచి ఫెరోమోన్ (PBW ల్యూర్) ట్రాప్‌లు పెట్టండి. వరుసగా మూడు రాత్రులు ట్రాప్‌కు రాత్రికి సుమారు 8 మాత్‌లు పడితే సిఫారసు చేసిన మందు, ఉదా: ప్రొఫెనోఫాస్ 50% EC లేదా క్వినాల్‌ఫాస్ 25% EC లీటరుకు 2 మి.లీ. పిచికారీ చేయండి.',
        'సాయంత్రం వేళ మొగ్గలు, కాయలు బాగా తడిసేలా పిచికారీ చేయండి. కొన్ని మందులకు నిరోధకత ఉన్నందున ప్రస్తుత స్థానిక సలహా కోసం వ్యవసాయ అధికారిని అడగండి.',
      ],
    },
    prevention: {
      en: [
        'Sow on time, together with neighbours, and use short-duration varieties. Do not leave the crop standing too long after picking.',
        'After the last picking, remove and burn or bury all cotton stalks and dried bolls. Do not keep ratoon cotton.',
        'Stick to the refuge rows recommended with Bt cotton seed.',
        'Do not store cotton seed from a bollworm-infested field for sowing.',
      ],
      te: [
        'సమయానికి, చుట్టుపక్కల రైతులతో కలిసి విత్తండి; తక్కువ కాలపు రకాలు వాడండి. చివరి కోత తర్వాత పంటను ఎక్కువ కాలం పొలంలో ఉంచకండి.',
        'చివరి కోత తర్వాత పత్తి కాండాలు, ఎండిన కాయలన్నీ తీసి కాల్చండి లేదా పూడ్చండి. రాటూన్ పత్తిని ఉంచకండి.',
        'బీటీ పత్తి విత్తనంతో సూచించిన రిఫ్యూజ్ వరుసలను తప్పక వేయండి.',
        'పురుగు సోకిన పొలం నుంచి పత్తి గింజలను విత్తనం కోసం నిల్వ ఉంచకండి.',
      ],
    },
    keywords: {
      en: ['boll', 'bolls', 'bollworm', 'worm', 'caterpillar', 'rosette', 'hole', 'pink', 'larva'],
      te: ['కాయ', 'కాయలు', 'పురుగు', 'గులాబీ', 'రంధ్ర', 'కాయతొలుచు', 'లార్వా', 'పత్తి కాయ'],
    },
  },

  whitefly: {
    crop: 'cotton',
    type: 'pest',
    name: { en: 'Whitefly', te: 'తెల్లదోమ (వైట్‌ఫ్లై)' },
    short: {
      en: 'Yellowing and sticky honeydew on leaves',
      te: 'ఆకులు పసుపు రంగు, జిగురు తేనె లాంటి పదార్థం',
    },
    visual:
      'Tiny white winged insects on the underside of cotton leaves that fly up when disturbed; yellowing and curling leaves; sticky honeydew and black sooty mould on the upper leaf surface.',
    symptoms: {
      en: [
        'Tiny white winged insects on the underside of leaves that fly up in a cloud when you shake the plant.',
        'Leaves turn yellow and curl. A sticky shine (honeydew) appears on the leaves, followed by black sooty mould.',
      ],
      te: [
        'ఆకుల అడుగు భాగంలో చిన్న తెల్లని రెక్కల పురుగులు ఉంటాయి; మొక్కను కదిలిస్తే గుంపుగా ఎగురుతాయి.',
        'ఆకులు పసుపు రంగులోకి మారి ముడుచుకుంటాయి. ఆకులపై జిగురుగా మెరిసే తేనె లాంటి పదార్థం, తర్వాత నల్లని బూజు ఏర్పడతాయి.',
      ],
    },
    causes: {
      en: [
        'The pest sucks sap and also spreads the cotton leaf curl virus.',
        'Hot, dry weather, too much nitrogen, weeds around the field and overuse of synthetic pyrethroids (which kill the whitefly\'s natural enemies) make it worse.',
      ],
      te: [
        'ఈ పురుగు రసం పీలుస్తుంది, అంతేకాక పత్తి ఆకు ముడత వైరస్‌ను కూడా వ్యాపింపజేస్తుంది.',
        'వేడి, పొడి వాతావరణం, నత్రజని ఎక్కువ వేయడం, పొలం చుట్టూ కలుపు మొక్కలు, సింథటిక్ పైరిత్రాయిడ్లను ఎక్కువగా వాడటం (దీని మిత్రపురుగులు చనిపోతాయి) వల్ల పెరుగుతుంది.',
      ],
    },
    treatment: {
      en: [
        'Hang yellow sticky traps – about 10 per acre – at crop height, and spray neem oil 5 ml per litre, covering the underside of leaves.',
        'If the number crosses about 6–8 adults per leaf, spray spiromesifen 22.9% SC at 1 ml per litre as per the label. Rotate with a different group next time.',
        'Avoid synthetic pyrethroids and do not mix many pesticides together.',
      ],
      te: [
        'పంట ఎత్తులో ఎకరాకు సుమారు 10 పసుపు రంగు జిగురు అట్టలు పెట్టండి; లీటరు నీటికి వేప నూనె 5 మి.లీ. ఆకుల అడుగు భాగం తడిసేలా పిచికారీ చేయండి.',
        'ఆకుకు 6–8 పెద్ద దోమలు దాటితే లేబుల్ ప్రకారం స్పైరోమెసిఫెన్ 22.9% SC లీటరుకు 1 మి.లీ. పిచికారీ చేయండి. తర్వాతిసారి వేరే గ్రూపు మందు వాడండి.',
        'సింథటిక్ పైరిత్రాయిడ్లు వాడకండి; అనేక మందులను కలిపి చల్లకండి.',
      ],
    },
    prevention: {
      en: [
        'Remove weeds and other host plants around the field.',
        'Do not over-apply nitrogen fertiliser; keep the crop healthy and evenly watered.',
        'Do not plant cotton next to okra, brinjal or other crops that hold whiteflies.',
        'Check the underside of 3 leaves per plant on 10 plants every week.',
      ],
      te: [
        'పొలం చుట్టూ కలుపు మొక్కలను, ఇతర ఆశ్రయ మొక్కలను తొలగించండి.',
        'నత్రజని ఎరువు ఎక్కువ వేయకండి; పంటను ఆరోగ్యంగా ఉంచి సమానంగా నీరు పెట్టండి.',
        'బెండ, వంకాయ వంటి తెల్లదోమ ఉండే పంటల పక్కన పత్తి వేయకండి.',
        'ప్రతి వారం 10 మొక్కలపై మొక్కకు 3 ఆకుల అడుగు భాగాన్ని చూడండి.',
      ],
    },
    keywords: {
      en: ['whitefly', 'white fly', 'sticky', 'honeydew', 'sooty', 'yellow leaves', 'white insects', 'flying insects'],
      te: ['తెల్లదోమ', 'జిగురు', 'తేనె', 'పసుపు', 'తెల్ల పురుగు', 'ఎగిరే'],
    },
  },

  // ---------------------------------------------------------------- TOMATO
  early_blight: {
    crop: 'tomato',
    type: 'disease',
    name: { en: 'Early Blight', te: 'ఎర్లీ బ్లైట్ (ముందస్తు మాడు తెగులు)' },
    short: {
      en: 'Target-like concentric rings on leaves',
      te: 'ఆకులపై వలయాలతో గురి బోర్డు లాంటి మచ్చలు',
    },
    visual:
      'Tomato leaves with dark brown spots showing concentric rings like a target board, surrounded by a yellow halo, starting on older lower leaves; dark sunken spots near the fruit stem; stem lesions.',
    symptoms: {
      en: [
        'Dark brown spots with rings inside, like a target board, with a yellow ring around them. They start on the oldest, lowest leaves.',
        'Leaves turn yellow and dry up from the bottom of the plant upwards. Dark, sunken spots can appear on the stem and near the stalk end of the fruit.',
      ],
      te: [
        'ఆకులపై గురి బోర్డు లాగా లోపల వలయాలు ఉన్న ముదురు గోధుమ రంగు మచ్చలు, చుట్టూ పసుపు వలయం ఉంటాయి. ఇవి ముందుగా అడుగు భాగంలోని పాత ఆకులపై మొదలవుతాయి.',
        'మొక్క అడుగు నుంచి పైకి ఆకులు పసుపు రంగులోకి మారి ఎండిపోతాయి. కాండంపై, కాయ తొడిమ వద్ద నల్లని, నొక్కుకున్న మచ్చలు రావచ్చు.',
      ],
    },
    causes: {
      en: [
        'A fungus (Alternaria solani) that lives on old plant debris and soil.',
        'Warm weather with alternating wet and dry spells, heavy dew, and plants stressed by lack of nutrients favour it.',
      ],
      te: [
        'పాత మొక్కల అవశేషాలు, నేలలో జీవించే శిలీంధ్రం (Alternaria solani) వల్ల వస్తుంది.',
        'వెచ్చని వాతావరణం, తడి–పొడి మార్పులు, ఎక్కువ మంచు, పోషకాల లోపంతో బలహీనపడిన మొక్కలలో ఎక్కువగా వస్తుంది.',
      ],
    },
    treatment: {
      en: [
        'Remove and destroy the lowest infected leaves.',
        'Spray mancozeb 2.5 g per litre or chlorothalonil 2 g per litre. Repeat every 7–10 days while the weather is humid; use azoxystrobin 1 ml per litre once in the cycle to avoid resistance.',
        'Give a balanced dose of fertiliser – weak, hungry plants catch the disease more easily.',
      ],
      te: [
        'అడుగున ఉన్న సోకిన ఆకులను తీసి నాశనం చేయండి.',
        'లీటరు నీటికి మాంకోజెబ్ 2.5 గ్రా. లేదా క్లోరోథలోనిల్ 2 గ్రా. పిచికారీ చేయండి. తేమ వాతావరణం ఉన్నంతవరకు ప్రతి 7–10 రోజులకు మళ్లీ చేయండి; నిరోధకత రాకుండా ఒకసారి అజోక్సిస్ట్రోబిన్ 1 మి.లీ. వాడండి.',
        'సమతుల్యంగా ఎరువులు వేయండి – బలహీన, ఆకలితో ఉన్న మొక్కలకు తెగులు త్వరగా సోకుతుంది.',
      ],
    },
    prevention: {
      en: [
        'Rotate tomato with cereals or legumes; do not grow tomato, potato or brinjal in the same plot two seasons in a row.',
        'Stake the plants and mulch the soil so leaves do not touch wet ground.',
        'Water at the base of the plants in the morning – not over the leaves.',
        'Clear old plant debris after harvest.',
      ],
      te: [
        'టమాటా తర్వాత ధాన్యాలు లేదా పప్పు జాతి పంటలతో పంట మార్పిడి చేయండి; ఒకే పొలంలో వరుసగా టమాటా, బంగాళాదుంప, వంకాయ వేయకండి.',
        'మొక్కలకు కర్రలు కట్టి, నేలపై మల్చింగ్ చేయండి – ఆకులు తడి నేలను తాకకూడదు.',
        'ఉదయం వేళ ఆకులపై కాకుండా మొక్కల మొదళ్ల వద్ద నీరు పెట్టండి.',
        'కోత తర్వాత పాత మొక్కల అవశేషాలను తొలగించండి.',
      ],
    },
    keywords: {
      en: ['rings', 'concentric', 'target', 'lower leaves', 'brown spots', 'early blight', 'dry leaves'],
      te: ['వలయ', 'వలయాలు', 'గురి', 'అడుగు ఆకులు', 'గోధుమ మచ్చ', 'ఎర్లీ బ్లైట్', 'ముదురు గోధుమ'],
    },
  },

  late_blight: {
    crop: 'tomato',
    type: 'disease',
    name: { en: 'Late Blight', te: 'లేట్ బ్లైట్ (ఆలస్య మాడు తెగులు)' },
    short: {
      en: 'Serious fungal disease of leaves and fruits',
      te: 'ఆకులు, కాయలను నాశనం చేసే తీవ్రమైన శిలీంధ్ర తెగులు',
    },
    visual:
      'Tomato leaves with large greasy water-soaked grey-green to dark brown patches, white fuzzy growth underneath in humid conditions, firm brown blotches on fruits, dark stem lesions; whole plant collapses quickly.',
    symptoms: {
      en: [
        'Large, greasy-looking, grey-green to dark brown patches on leaves. In humid mornings a white fuzzy growth shows on the underside.',
        'Firm, brown, greasy blotches on fruits; dark streaks on the stem. A whole field can collapse within a few days in cool, wet weather.',
      ],
      te: [
        'ఆకులపై పెద్ద, జిడ్డులా కనిపించే, బూడిద-ఆకుపచ్చ నుంచి ముదురు గోధుమ రంగు మచ్చలు ఏర్పడతాయి. తేమగా ఉన్న ఉదయాల్లో అడుగున తెల్లని బూజు కనిపిస్తుంది.',
        'కాయలపై గట్టి, గోధుమ రంగు, జిడ్డు మచ్చలు; కాండంపై నల్లని చారలు వస్తాయి. చల్లని, తడి వాతావరణంలో కొద్ది రోజుల్లోనే పొలం మొత్తం దెబ్బతినవచ్చు.',
      ],
    },
    causes: {
      en: [
        'A water mould (Phytophthora infestans) spread by wind and rain splash.',
        'Cool nights (10–24 °C), fog, drizzle and humidity above 90% for many hours make it explode.',
      ],
      te: [
        'గాలి, వర్షపు చినుకుల ద్వారా వ్యాపించే శిలీంధ్రం లాంటి జీవి (Phytophthora infestans) వల్ల వస్తుంది.',
        'చల్లని రాత్రులు (10–24 °C), పొగమంచు, చినుకులు, చాలా గంటలు 90% పైగా తేమ ఉంటే వేగంగా వ్యాపిస్తుంది.',
      ],
    },
    treatment: {
      en: [
        'Act at once – this disease moves fast. Remove and bury (do not compost) heavily infected plants and fruits.',
        'Spray metalaxyl + mancozeb at 2.5 g per litre or cymoxanil + mancozeb at 3 g per litre, wetting the leaves well. Repeat after 7 days in wet weather and alternate with a different fungicide.',
        'Do not harvest or work in the field when plants are wet, to avoid spreading spores.',
      ],
      te: [
        'వెంటనే చర్య తీసుకోండి – ఈ తెగులు చాలా వేగంగా వ్యాపిస్తుంది. ఎక్కువగా సోకిన మొక్కలను, కాయలను తీసి పూడ్చండి (కంపోస్ట్ చేయకండి).',
        'లీటరు నీటికి మెటలాక్సిల్ + మాంకోజెబ్ 2.5 గ్రా. లేదా సైమోక్సానిల్ + మాంకోజెబ్ 3 గ్రా. ఆకులు బాగా తడిసేలా పిచికారీ చేయండి. తడి వాతావరణంలో 7 రోజుల తర్వాత మళ్లీ చేయండి; ఈసారి వేరే శిలీంద్రనాశిని వాడండి.',
        'మొక్కలు తడిగా ఉన్నప్పుడు పొలంలో పని చేయకండి, కాయలు కోయకండి – తెగులు కణాలు వ్యాపిస్తాయి.',
      ],
    },
    prevention: {
      en: [
        'In cool, foggy or rainy forecasts, spray a protective fungicide like mancozeb 2.5 g per litre BEFORE symptoms appear.',
        'Use healthy seedlings, staking and wide spacing for good airflow.',
        'Avoid overhead irrigation; water in the morning at the base of the plant.',
        'Do not plant tomato next to potato, and remove volunteer plants.',
      ],
      te: [
        'చల్లని, పొగమంచు లేదా వర్షాల సూచన ఉన్నప్పుడు లక్షణాలు కనిపించక ముందే మాంకోజెబ్ 2.5 గ్రా. లీటరుకు వంటి రక్షణ మందు పిచికారీ చేయండి.',
        'ఆరోగ్యమైన నారు, కర్రలు కట్టడం, తగినంత దూరం – గాలి బాగా ఆడేలా చూడండి.',
        'పై నుంచి నీరు చల్లకండి; ఉదయం మొక్కల మొదళ్ల వద్ద నీరు పెట్టండి.',
        'బంగాళాదుంప పక్కన టమాటా వేయకండి; తనంతట తామే మొలిచిన మొక్కలను తొలగించండి.',
      ],
    },
    keywords: {
      en: ['late blight', 'blight', 'greasy', 'water soaked', 'white fuzz', 'fruit blotch', 'collapse', 'fog'],
      te: ['లేట్ బ్లైట్', 'జిడ్డు', 'తెల్లని బూజు', 'కాయలపై', 'మాడిపోవ', 'పొగమంచు'],
    },
  },

  tylcv: {
    crop: 'tomato',
    type: 'disease',
    name: { en: 'Tomato Yellow Leaf Curl', te: 'టమాటా పసుపు ఆకు ముడత (TYLCV)' },
    short: {
      en: 'Yellowing and curling of leaves',
      te: 'ఆకులు పసుపు రంగులోకి మారి ముడుచుకోవడం',
    },
    visual:
      'Tomato plant with leaf margins yellowing and curling upward and inward like a cup, small crumpled leaves, stunted bushy plant, flower drop and poor fruit set.',
    symptoms: {
      en: [
        'Leaf edges turn yellow and the leaves curl upward and inward, cup-shaped. New leaves stay small and crumpled.',
        'The plant is stunted and bushy, flowers drop and very few fruits form – especially when infected young.',
      ],
      te: [
        'ఆకుల అంచులు పసుపు రంగులోకి మారి, ఆకులు గిన్నెలా పైకి, లోపలికి ముడుచుకుంటాయి. కొత్త ఆకులు చిన్నగా, ముడతలుగా ఉంటాయి.',
        'మొక్క పొట్టిగా, గుబురుగా ఉండి, పూలు రాలి, కాయలు చాలా తక్కువగా కాస్తాయి – ముఖ్యంగా చిన్న వయసులోనే సోకితే.',
      ],
    },
    causes: {
      en: [
        'A virus (Begomovirus) spread by whiteflies; it cannot spread by touch or seed in the field.',
        'Hot, dry weather increases whitefly. Infected nursery seedlings and weeds near the field are the usual source.',
      ],
      te: [
        'తెల్లదోమల ద్వారా వ్యాపించే వైరస్ (Begomovirus) వల్ల వస్తుంది.',
        'వేడి, పొడి వాతావరణంలో తెల్లదోమ పెరుగుతుంది. సోకిన నారు, పొలం దగ్గరి కలుపు మొక్కలే సాధారణ వనరులు.',
      ],
    },
    treatment: {
      en: [
        'Infected plants cannot be cured. Pull out and bury young infected plants straight away.',
        'Control whiteflies: yellow sticky traps (about 10 per acre) and neem oil 5 ml per litre. For heavy infestation use a recommended insecticide such as imidacloprid 17.8% SL at 0.3 ml per litre, as per the label.',
        'Spray early morning or evening, covering the underside of the leaves.',
      ],
      te: [
        'సోకిన మొక్కలకు చికిత్స లేదు. చిన్న వయసులోనే సోకిన మొక్కలను వెంటనే పీకి పూడ్చండి.',
        'తెల్లదోమను అదుపు చేయండి: ఎకరాకు సుమారు 10 పసుపు జిగురు అట్టలు, లీటరు నీటికి వేప నూనె 5 మి.లీ. ఎక్కువగా ఉంటే లేబుల్ ప్రకారం ఇమిడాక్లోప్రిడ్ 17.8% SL లీటరుకు 0.3 మి.లీ. వంటి సిఫారసు చేసిన మందు వాడండి.',
        'తెల్లవారుజామున లేదా సాయంత్రం, ఆకుల అడుగు భాగం తడిసేలా పిచికారీ చేయండి.',
      ],
    },
    prevention: {
      en: [
        'Raise seedlings under a 40–50 mesh insect-proof net; plant only clean, healthy seedlings.',
        'Choose leaf-curl-tolerant hybrids available in your area.',
        'Use silver reflective mulch and grow maize or sorghum as a border.',
        'Keep weeds and old tomato plants away from the field.',
      ],
      te: [
        'నారును 40–50 మెష్ కీటక నిరోధక వలలో పెంచండి; శుభ్రమైన, ఆరోగ్యమైన నారునే నాటండి.',
        'మీ ప్రాంతంలో లభించే ఆకు ముడతను తట్టుకునే హైబ్రిడ్లు ఎంచుకోండి.',
        'వెండి రంగు ప్లాస్టిక్ మల్చింగ్ వాడండి; అంచుల్లో మొక్కజొన్న లేదా జొన్న వేయండి.',
        'కలుపు మొక్కలను, పాత టమాటా మొక్కలను పొలం దగ్గర ఉండనీయకండి.',
      ],
    },
    keywords: {
      en: ['curl', 'curling', 'yellow', 'yellowing', 'cup', 'stunted', 'crumpled', 'virus', 'whitefly'],
      te: ['ముడత', 'ముడుచు', 'పసుపు', 'పొట్టిగా', 'వైరస్', 'తెల్లదోమ', 'ఆకులు ముడుచుకు'],
    },
  },
};

// Sanity check at load time: every problem belongs to a listed crop and every crop lists real problems.
for (const c of crops) {
  for (const p of c.problems) {
    if (!problems[p] || problems[p].crop !== c.key) {
      throw new Error(`Knowledge base mismatch: ${p} is not set up under ${c.key}`);
    }
  }
}

module.exports = { crops, problems };
