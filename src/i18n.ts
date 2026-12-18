export type Lang = 'bn' | 'en';

export type ModuleId = 'mod1' | 'mod2' | 'mod3';

export interface Translations {
  appTitle: string;
  appSubtitle: string;
  institutionBadge: string;
  reset: string;
  langToggleLabel: string;
  tabs: {
    mod1Short: string;
    mod1Full: string;
    mod2Short: string;
    mod2Full: string;
    mod3Short: string;
    mod3Full: string;
  };
  m1: {
    controlsTitle: string;
    vesselA: string;
    vesselASub: string;
    vesselB: string;
    vesselBSub: string;
    mass: string;
    temp: string;
    bridgeSection: string;
    connectBridge: string;
    disconnectBridge: string;
    pauseSim: string;
    resumeSim: string;
    presetsTitle: string;
    presetParadox: string;
    presetEqual: string;
    presetColdCup: string;
    telemetryTitle: string;
    avgKeLabel: string;
    avgKeDesc: string;
    internalEnergyLabel: string;
    internalEnergyDesc: string;
    moleculeRatio: string;
    heatFlowDirection: string;
    flowAToB: string;
    flowBToA: string;
    flowNone: string;
    equilibriumReached: string;
    bridgeDisconnected: string;
    equilibriumTemp: string;
    keyInsightTitle: string;
    keyInsightBody: string;
    heatRate: string;
    canvasVesselA: string;
    canvasVesselB: string;
    canvasBridgeLabel: string;
    canvasNoBridge: string;
    canvasHeatFlux: string;
    canvasEqReached: string;
  };
  m2: {
    controlsTitle: string;
    sensorSelector: string;
    bathTemp: string;
    bathPresets: string;
    presetCryo: string;
    presetIce: string;
    presetRoom: string;
    presetEthanolBoil: string;
    presetSteam: string;
    presetSuperheat: string;
    telemetryTitle: string;
    substanceLabel: string;
    propertyLabel: string;
    rangeLabel: string;
    currentValue: string;
    icePointVal: string;
    steamPointVal: string;
    calibrationFormula: string;
    liveSubstitution: string;
    operatingState: string;
    stateNormal: string;
    stateFrozen: string;
    stateBoiling: string;
    mercuryFreezeWarn: string;
    alcoholBoilWarn: string;
    graphTitle: string;
    graphHint: string;
    icePointTag: string;
    steamPointTag: string;
    sensors: {
      mercury: {
        name: string;
        short: string;
        substance: string;
        property: string;
        range: string;
        unit: string;
        symbol: string;
      };
      alcohol: {
        name: string;
        short: string;
        substance: string;
        property: string;
        range: string;
        unit: string;
        symbol: string;
      };
      platinum: {
        name: string;
        short: string;
        substance: string;
        property: string;
        range: string;
        unit: string;
        symbol: string;
      };
      gas: {
        name: string;
        short: string;
        substance: string;
        property: string;
        range: string;
        unit: string;
        symbol: string;
      };
    };
  };
  m3: {
    controlsTitle: string;
    bathTempLabel: string;
    customScaleTitle: string;
    xIceLabel: string;
    xSteamLabel: string;
    presetsTitle: string;
    presetIce: string;
    presetBody: string;
    presetCF: string;
    presetFK: string;
    presetDouble: string;
    presetAbsZero: string;
    presetSteam: string;
    telemetryTitle: string;
    scaleCol: string;
    readingCol: string;
    intervalCol: string;
    celsiusName: string;
    fahrenheitName: string;
    kelvinName: string;
    customName: string;
    formulaTitle: string;
    commonRatioLabel: string;
    deltaTitle: string;
    deltaSubtitle: string;
    deltaInputLabel: string;
    deltaNote: string;
    dragHint: string;
    zoomFull: string;
    zoomFixed: string;
    iceLine: string;
    steamLine: string;
    absZeroLine: string;
    coincidenceCF: string;
    coincidenceFK: string;
    coincidenceDouble: string;
  };
}

export const TRANSLATIONS: Record<Lang, Translations> = {
  bn: {
    appTitle: 'তাপ, তাপমাত্রা, অভ্যন্তরীণ শক্তি ও থার্মোমিটার স্কেল ল্যাব',
    appSubtitle: 'তাপপদার্থবিজ্ঞান ইন্টারেক্টিভ সিমুলেশন স্টুডিও',
    institutionBadge: 'উদ্ভাস',
    reset: 'রিসেট',
    langToggleLabel: 'English',
    tabs: {
      mod1Short: 'মডিউল ১: তাপ ও অভ্যন্তরীণ শক্তি',
      mod1Full: 'মডিউল ১: তাপ, তাপমাত্রা ও অভ্যন্তরীণ শক্তি',
      mod2Short: 'মডিউল ২: তাপমাত্রিক ধর্ম',
      mod2Full: 'মডিউল ২: পদার্থের তাপমাত্রিক ধর্ম ও থার্মোমিটার',
      mod3Short: 'মডিউল ৩: তাপমাত্রার স্কেলসমূহ',
      mod3Full: 'মডিউল ৩: তাপমাত্রার স্কেলসমূহ ও গাণিতিক সমস্যা',
    },
    m1: {
      controlsTitle: 'পাত্র ও তাপীয় সংযোগ নিয়ন্ত্রণ',
      vesselA: 'পাত্র A: ছোট কাপের ফুটন্ত পানি',
      vesselASub: 'কম ভর · উচ্চ তাপমাত্রা',
      vesselB: 'পাত্র B: বড় বালতির কুসুম গরম পানি',
      vesselBSub: 'বেশি ভর · অপেক্ষাকৃত কম তাপমাত্রা',
      mass: 'পানির ভর',
      temp: 'তাপমাত্রা',
      bridgeSection: 'তাপ সুপরিবাহী তামার সেতু',
      connectBridge: 'তাপীয় সংযোগ দাও',
      disconnectBridge: 'সংযোগ বিচ্ছিন্ন করো',
      pauseSim: 'বিরতি দাও',
      resumeSim: 'চালু করো',
      presetsTitle: 'দ্রুত পরীক্ষণ প্রিসেট',
      presetParadox: 'ছোট কাপ (95°C) বনাম বড় বালতি (35°C)',
      presetEqual: 'সমান ভর মিশ্রণ (2 kg + 2 kg)',
      presetColdCup: 'ঠান্ডা কাপ (10°C) বনাম গরম বালতি (75°C)',
      telemetryTitle: 'লাইভ তাপগতীয় পরিমাপ',
      avgKeLabel: 'গড় আণবিক গতিশক্তি (Eₖ,avg)',
      avgKeDesc: 'প্রতি অণুর গড় গতিশক্তি ∝ পরম তাপমাত্রা (T)',
      internalEnergyLabel: 'মোট অভ্যন্তরীণ শক্তি (U = mcT)',
      internalEnergyDesc: 'সকল অণুর সম্মিলিত শক্তি (ভর ও তাপমাত্রা উভয়ের ওপর নির্ভরশীল)',
      moleculeRatio: 'অণুর সংখ্যার অনুপাত (N₂ : N₁)',
      heatFlowDirection: 'তাপ প্রবাহের দিক',
      flowAToB: 'পাত্র A → পাত্র B (উচ্চ T থেকে নিম্ন T)',
      flowBToA: 'পাত্র B → পাত্র A (উচ্চ T থেকে নিম্ন T)',
      flowNone: 'কোনো নিট তাপ প্রবাহ নেই',
      equilibriumReached: 'তাপীয় সাম্যাবস্থা অর্জিত (T₁ = T₂)',
      bridgeDisconnected: 'তামার সেতু বিচ্ছিন্ন রয়েছে',
      equilibriumTemp: 'সাম্যাবস্থার তাপমাত্রা (T_eq)',
      keyInsightTitle: 'মূল পদার্থবৈজ্ঞানিক ধারণা',
      keyInsightBody:
        'বড় বালতির মোট অভ্যন্তরীণ শক্তি (U₂) ছোট কাপের চেয়ে বহুগুণ বেশি হলেও তাপ সর্বদা বেশি তাপমাত্রার ছোট কাপ (T₁) থেকে কম তাপমাত্রার বড় বালতিতে (T₂) প্রবাহিত হয়।',
      heatRate: 'তাপ প্রবাহের হার (Q̇)',
      canvasVesselA: 'পাত্র A (ছোট কাপ)',
      canvasVesselB: 'পাত্র B (বড় বালতি)',
      canvasBridgeLabel: 'তামার তাপ পরিবাহী সেতু',
      canvasNoBridge: 'সংযোগ বিচ্ছিন্ন — "তাপীয় সংযোগ দাও" ক্লিক করুন',
      canvasHeatFlux: 'তাপ প্রবাহ (Q̇)',
      canvasEqReached: 'তাপীয় সাম্যাবস্থা (T_eq)',
    },
    m2: {
      controlsTitle: 'থার্মোমিটার ও তাপ-কুণ্ড নিয়ন্ত্রণ',
      sensorSelector: 'থার্মোমিটারের ধরন নির্বাচন',
      bathTemp: 'তাপ-কুণ্ডের তাপমাত্রা (θ)',
      bathPresets: 'তাপমাত্রার মানদণ্ড বিন্দু',
      presetCryo: 'অতিশীতল (-45°C)',
      presetIce: 'বরফ বিন্দু (0°C)',
      presetRoom: 'কক্ষ তাপমাত্রা (25°C)',
      presetEthanolBoil: 'অ্যালকোহল স্ফুটন (85°C)',
      presetSteam: 'স্টিম বিন্দু (100°C)',
      presetSuperheat: 'উচ্চ তাপ (140°C)',
      telemetryTitle: 'তাপমাত্রিক ধর্ম ও ক্যালিব্রেশন',
      substanceLabel: 'তাপমাত্রিক পদার্থ',
      propertyLabel: 'তাপমাত্রিক ধর্ম (X)',
      rangeLabel: 'কার্যকর পাল্লা',
      currentValue: 'বর্তমান মান (X_θ)',
      icePointVal: 'বরফ বিন্দুতে মান (X₀)',
      steamPointVal: 'স্টিম বিন্দুতে মান (X₁₀₀)',
      calibrationFormula: 'ক্যালিব্রেশন সমীকরণ',
      liveSubstitution: 'লাইভ মান প্রতিস্থাপন',
      operatingState: 'সেন্সরের অবস্থা',
      stateNormal: 'সুষম রৈখিক অঞ্চল',
      stateFrozen: 'কঠিনীভবন সীমা অতিক্রান্ত',
      stateBoiling: 'স্ফুটন সীমা অতিক্রান্ত',
      mercuryFreezeWarn: 'সতর্কতা: পারদ -39°C তাপমাত্রায় জমে কঠিন হয়ে যায়!',
      alcoholBoilWarn: 'সতর্কতা: অ্যালকোহল +78°C তাপমাত্রায় ফুটে বাষ্পীভূত হয়!',
      graphTitle: 'তাপমাত্রিক ধর্ম X(θ) বনাম তাপমাত্রা (θ)',
      graphHint: 'গ্রাফের ওপর ড্র্যাগ করে তাপমাত্রা পরিবর্তন করুন',
      icePointTag: 'বরফ বিন্দু (0°C, X₀)',
      steamPointTag: 'স্টিম বিন্দু (100°C, X₁₀₀)',
      sensors: {
        mercury: {
          name: 'পারদ থার্মোমিটার',
          short: 'পারদ (Hg)',
          substance: 'তরল পারদ (Hg)',
          property: 'তরল স্তম্ভের দৈর্ঘ্য / আয়তন প্রসারণ (l)',
          range: '-39°C থেকে +357°C',
          unit: 'cm',
          symbol: 'l',
        },
        alcohol: {
          name: 'অ্যালকোহল থার্মোমিটার',
          short: 'অ্যালকোহল',
          substance: 'রঞ্জিত ইথানল (C₂H₅OH)',
          property: 'তরল স্তম্ভের দৈর্ঘ্য / আয়তন প্রসারণ (l)',
          range: '-115°C থেকে +78°C',
          unit: 'cm',
          symbol: 'l',
        },
        platinum: {
          name: 'প্লাটিনাম রোধ থার্মোমিটার',
          short: 'রোধ (Pt100)',
          substance: 'প্লাটিনাম তারের কুণ্ডলী (Pt)',
          property: 'তড়িৎ রোধ, R_θ = R₀(1 + αθ)',
          range: '-200°C থেকে +850°C',
          unit: 'Ω',
          symbol: 'R',
        },
        gas: {
          name: 'স্থির আয়তন গ্যাস থার্মোমিটার',
          short: 'গ্যাস (P-V)',
          substance: 'আদর্শ গ্যাস (He / N₂)',
          property: 'স্থির আয়তনে গ্যাসের চাপ, P_θ = P₀(1 + βθ)',
          range: '-270°C থেকে +1500°C',
          unit: 'kPa',
          symbol: 'P',
        },
      },
    },
    m3: {
      controlsTitle: 'তাপমাত্রা ও কাস্টম স্কেল নিয়ন্ত্রণ',
      bathTempLabel: 'সমন্বিত তাপমাত্রা (সেলসিয়াস ভিত্তি)',
      customScaleTitle: 'ত্রুটিপূর্ণ / কাস্টম স্কেল (°X) সেটিংস',
      xIceLabel: 'নিম্ন স্থির বিন্দু / বরফ বিন্দু (X_ice)',
      xSteamLabel: 'ঊর্ধ্ব স্থির বিন্দু / স্টিম বিন্দু (X_steam)',
      presetsTitle: 'এক-ক্লিক গুরুত্বপূর্ণ প্রিসেট',
      presetIce: 'বরফ বিন্দু (0°C = 32°F = 273.15 K)',
      presetBody: 'মানবদেহের তাপমাত্রা (37°C = 98.6°F)',
      presetCF: 'সেলসিয়াস = ফারেনহাইট (-40°C = -40°F)',
      presetFK: 'ফারেনহাইট = কেলভিন (574.25°F = 574.25 K)',
      presetDouble: 'ফারেনহাইট, সেলসিয়াসের দ্বিগুণ (160°C = 320°F)',
      presetAbsZero: 'পরম শূন্য (-273.15°C = 0 K)',
      presetSteam: 'স্টিম বিন্দু (100°C = 212°F)',
      telemetryTitle: 'বহু-স্কেল রূপান্তর ও সমীকরণ',
      scaleCol: 'স্কেল',
      readingCol: 'বর্তমান পাঠ',
      intervalCol: 'মৌলিক ব্যবধান',
      celsiusName: 'সেলসিয়াস (°C)',
      fahrenheitName: 'ফারেনহাইট (°F)',
      kelvinName: 'কেলভিন (K)',
      customName: 'কাস্টম (°X)',
      formulaTitle: 'সার্বজনীন মৌলিক ব্যবধান অনুপাত',
      commonRatioLabel: 'অভিন্ন মাত্রাহীন অনুপাত',
      deltaTitle: 'তাপমাত্রার পার্থক্য (ΔT) ক্যালকুলেটর',
      deltaSubtitle: 'পরম পাঠ বনাম তাপমাত্রা পরিবর্তনের পার্থক্য',
      deltaInputLabel: 'তাপমাত্রা বৃদ্ধি (ΔC)',
      deltaNote: 'মনে রাখুন: ΔT রূপান্তরে +32 যোগ হয় না; ΔC = ΔK = (5/9)ΔF।',
      dragHint: 'ক্যানভাসের লেজার রেখাটি সরাসরি উপরে-নিচে ড্র্যাগ করুন',
      zoomFull: 'পূর্ণ পাল্লা (-273°C – 600°C)',
      zoomFixed: 'স্থির বিন্দু জুম (-50°C – 150°C)',
      iceLine: 'বরফ বিন্দু (LFP)',
      steamLine: 'স্টিম বিন্দু (UFP)',
      absZeroLine: 'পরম শূন্য (0 K)',
      coincidenceCF: 'সেলসিয়াস ও ফারেনহাইট পাঠ সমান (-40°)',
      coincidenceFK: 'ফারেনহাইট ও কেলভিন পাঠ সমান (574.25)',
      coincidenceDouble: 'ফারেনহাইট পাঠ সেলসিয়াসের ঠিক দ্বিগুণ (F = 2C)',
    },
  },
  en: {
    appTitle: 'Heat, Temperature, Internal Energy & Temperature Scales Studio',
    appSubtitle: 'Interactive Thermal Physics Simulation Workbench',
    institutionBadge: 'উদ্ভাস',
    reset: 'Reset',
    langToggleLabel: 'বাংলা',
    tabs: {
      mod1Short: 'Module 1: Heat & Internal Energy',
      mod1Full: 'Module 1: Heat, Temperature & Internal Energy Flow',
      mod2Short: 'Module 2: Thermometric Properties',
      mod2Full: 'Module 2: Thermometric Properties of Matter',
      mod3Short: 'Module 3: Temperature Scales',
      mod3Full: 'Module 3: Celsius, Fahrenheit, Kelvin & Custom Scales',
    },
    m1: {
      controlsTitle: 'Vessels & Thermal Bridge Controls',
      vesselA: 'Vessel A: Small Cup of Boiling Water',
      vesselASub: 'Low Mass · High Temperature',
      vesselB: 'Vessel B: Large Tub of Lukewarm Water',
      vesselBSub: 'High Mass · Lower Temperature',
      mass: 'Water Mass',
      temp: 'Temperature',
      bridgeSection: 'Conducting Copper Thermal Bridge',
      connectBridge: 'Connect Thermal Bridge',
      disconnectBridge: 'Disconnect Bridge',
      pauseSim: 'Pause',
      resumeSim: 'Resume',
      presetsTitle: 'Quick Experiment Presets',
      presetParadox: 'Small Cup (95°C) vs Large Tub (35°C)',
      presetEqual: 'Equal Mass Mixing (2 kg + 2 kg)',
      presetColdCup: 'Cold Cup (10°C) vs Warm Tub (75°C)',
      telemetryTitle: 'Live Thermodynamic Telemetry',
      avgKeLabel: 'Avg. Molecular Kinetic Energy (Eₖ,avg)',
      avgKeDesc: 'Kinetic energy per molecule ∝ Absolute Temperature (T)',
      internalEnergyLabel: 'Total Internal Energy (U = mcT)',
      internalEnergyDesc: 'Combined energy of all molecules (depends on mass & T)',
      moleculeRatio: 'Molecule Count Ratio (N₂ : N₁)',
      heatFlowDirection: 'Heat Flow Direction',
      flowAToB: 'Vessel A → Vessel B (Higher T to Lower T)',
      flowBToA: 'Vessel B → Vessel A (Higher T to Lower T)',
      flowNone: 'Zero Net Heat Flow',
      equilibriumReached: 'Thermal Equilibrium Reached (T₁ = T₂)',
      bridgeDisconnected: 'Copper bridge is disconnected',
      equilibriumTemp: 'Equilibrium Temperature (T_eq)',
      keyInsightTitle: 'Core Physical Principle',
      keyInsightBody:
        'Even though the large tub holds far more total internal energy (U₂ ≫ U₁), thermal energy always flows spontaneously from the higher-temperature cup (T₁) to the lower-temperature tub (T₂).',
      heatRate: 'Heat Transfer Rate (Q̇)',
      canvasVesselA: 'Vessel A (Small Cup)',
      canvasVesselB: 'Vessel B (Large Tub)',
      canvasBridgeLabel: 'Conducting Copper Bridge',
      canvasNoBridge: 'Disconnected — Click "Connect Thermal Bridge"',
      canvasHeatFlux: 'Heat Flux (Q̇)',
      canvasEqReached: 'Thermal Equilibrium (T_eq)',
    },
    m2: {
      controlsTitle: 'Sensor & Thermal Bath Controls',
      sensorSelector: 'Select Thermometric Sensor',
      bathTemp: 'Thermal Bath Temperature (θ)',
      bathPresets: 'Calibration & Limit Checkpoints',
      presetCryo: 'Cryogenic (-45°C)',
      presetIce: 'Ice Point (0°C)',
      presetRoom: 'Room Temp (25°C)',
      presetEthanolBoil: 'Ethanol Boil (85°C)',
      presetSteam: 'Steam Point (100°C)',
      presetSuperheat: 'High Heat (140°C)',
      telemetryTitle: 'Thermometric Property Telemetry',
      substanceLabel: 'Thermometric Substance',
      propertyLabel: 'Thermometric Property (X)',
      rangeLabel: 'Operating Range',
      currentValue: 'Current Reading (X_θ)',
      icePointVal: 'Ice Point Anchor (X₀)',
      steamPointVal: 'Steam Point Anchor (X₁₀₀)',
      calibrationFormula: 'Calibration Formula',
      liveSubstitution: 'Live Numerical Substitution',
      operatingState: 'Sensor Operating State',
      stateNormal: 'Linear Operating Region',
      stateFrozen: 'Below Freezing Limit',
      stateBoiling: 'Above Boiling Limit',
      mercuryFreezeWarn: 'Limit Alert: Mercury freezes solid at -39°C!',
      alcoholBoilWarn: 'Limit Alert: Ethanol boils into vapor at +78°C!',
      graphTitle: 'Thermometric Property X(θ) vs Temperature (θ)',
      graphHint: 'Drag directly across the graph to sweep temperature',
      icePointTag: 'Ice Point (0°C, X₀)',
      steamPointTag: 'Steam Point (100°C, X₁₀₀)',
      sensors: {
        mercury: {
          name: 'Mercury Capillary Thermometer',
          short: 'Mercury (Hg)',
          substance: 'Liquid Mercury (Hg)',
          property: 'Capillary Column Length / Volume (l)',
          range: '-39°C to +357°C',
          unit: 'cm',
          symbol: 'l',
        },
        alcohol: {
          name: 'Alcohol Capillary Thermometer',
          short: 'Alcohol',
          substance: 'Dyed Ethanol (C₂H₅OH)',
          property: 'Capillary Column Length / Volume (l)',
          range: '-115°C to +78°C',
          unit: 'cm',
          symbol: 'l',
        },
        platinum: {
          name: 'Platinum Resistance Thermometer',
          short: 'Platinum (Pt100)',
          substance: 'Platinum Wire Coil (Pt)',
          property: 'Electrical Resistance, R_θ = R₀(1 + αθ)',
          range: '-200°C to +850°C',
          unit: 'Ω',
          symbol: 'R',
        },
        gas: {
          name: 'Constant-Volume Gas Thermometer',
          short: 'Gas (P-V)',
          substance: 'Ideal Gas (He / N₂)',
          property: 'Gas Pressure at Constant V, P_θ = P₀(1 + βθ)',
          range: '-270°C to +1500°C',
          unit: 'kPa',
          symbol: 'P',
        },
      },
    },
    m3: {
      controlsTitle: 'Temperature & Custom Scale Controls',
      bathTempLabel: 'Master Bath Temperature (Celsius Base)',
      customScaleTitle: 'Arbitrary / Faulty Scale (°X) Anchors',
      xIceLabel: 'Lower Fixed Point / Ice Point (X_ice)',
      xSteamLabel: 'Upper Fixed Point / Steam Point (X_steam)',
      presetsTitle: 'One-Click Landmark Presets',
      presetIce: 'Ice Point (0°C = 32°F = 273.15 K)',
      presetBody: 'Human Body Temp (37°C = 98.6°F)',
      presetCF: 'Celsius = Fahrenheit (-40°C = -40°F)',
      presetFK: 'Fahrenheit = Kelvin (574.25°F = 574.25 K)',
      presetDouble: 'Fahrenheit Double of Celsius (160°C = 320°F)',
      presetAbsZero: 'Absolute Zero (-273.15°C = 0 K)',
      presetSteam: 'Steam Point (100°C = 212°F)',
      telemetryTitle: 'Multi-Scale Conversion & Solver',
      scaleCol: 'Scale',
      readingCol: 'Reading',
      intervalCol: 'Divisions',
      celsiusName: 'Celsius (°C)',
      fahrenheitName: 'Fahrenheit (°F)',
      kelvinName: 'Kelvin (K)',
      customName: 'Custom (°X)',
      formulaTitle: 'Universal Fundamental Interval Ratio',
      commonRatioLabel: 'Identical Normalized Ratio',
      deltaTitle: 'Temperature Interval (ΔT) Calculator',
      deltaSubtitle: 'Absolute temperature vs. temperature change',
      deltaInputLabel: 'Temperature Change (ΔC)',
      deltaNote: 'Notice: Never add +32 for intervals; ΔC = ΔK = (5/9)ΔF.',
      dragHint: 'Drag the horizontal laser cursor directly on the canvas',
      zoomFull: 'Full Span (-273°C – 600°C)',
      zoomFixed: 'Fixed-Point Zoom (-50°C – 150°C)',
      iceLine: 'Ice Point (LFP)',
      steamLine: 'Steam Point (UFP)',
      absZeroLine: 'Absolute Zero (0 K)',
      coincidenceCF: 'Celsius & Fahrenheit Coincidence (-40°)',
      coincidenceFK: 'Fahrenheit & Kelvin Coincidence (574.25)',
      coincidenceDouble: 'Fahrenheit is Exactly Double Celsius (F = 2C)',
    },
  },
};
