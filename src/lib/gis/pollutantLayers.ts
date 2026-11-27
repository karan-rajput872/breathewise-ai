export type PollutantLayerId = 'aqi' | 'pm2_5' | 'pm10' | 'no2' | 'so2' | 'co' | 'o3';

export interface LegendRange {
  label: string;
  rangeText: string;
  color: string;
  description: string;
}

export interface PollutantLayerConfig {
  id: PollutantLayerId;
  label: string;
  fullName: string;
  unit: string;
  chemicalFormula: string;
  description: string;
  legend: {
    title: string;
    unit: string;
    ranges: LegendRange[];
  };
}

export const POLLUTANT_LAYERS: Record<PollutantLayerId, PollutantLayerConfig> = {
  aqi: {
    id: 'aqi',
    label: 'CPCB Composite',
    fullName: 'CPCB Composite Air Quality Index',
    unit: 'AQI Index (0–500)',
    chemicalFormula: 'AQI',
    description: 'Statutory Indian National composite air quality index determined by the worst dominant sub-index.',
    legend: {
      title: 'CPCB AQI Category Index (Composite):',
      unit: 'AQI Index',
      ranges: [
        { label: 'Good', rangeText: '0 – 50', color: '#10B981', description: 'Minimal health impact' },
        { label: 'Satisfactory', rangeText: '51 – 100', color: '#84CC16', description: 'Minor breathing discomfort to sensitive people' },
        { label: 'Moderate', rangeText: '101 – 200', color: '#F59E0B', description: 'Breathing discomfort to people with asthma and heart disease' },
        { label: 'Poor', rangeText: '201 – 300', color: '#F97316', description: 'Breathing discomfort to most people on prolonged exposure' },
        { label: 'Very Poor', rangeText: '301 – 400', color: '#EF4444', description: 'Respiratory illness on prolonged exposure' },
        { label: 'Severe', rangeText: '401 – 500+', color: '#7F1D1D', description: 'Affects healthy people and seriously impacts those with existing disease' },
      ],
    },
  },
  pm2_5: {
    id: 'pm2_5',
    label: 'PM2.5',
    fullName: 'Fine Particulate Matter (≤2.5 µm)',
    unit: 'µg/m³',
    chemicalFormula: 'PM₂.₅',
    description: 'Ultra-fine aerosol particles capable of deep alveolar penetration and bloodstream absorption.',
    legend: {
      title: 'PM2.5 Concentration Thresholds (µg/m³):',
      unit: 'µg/m³',
      ranges: [
        { label: 'Good', rangeText: '0 – 30', color: '#10B981', description: 'Clear air' },
        { label: 'Satisfactory', rangeText: '31 – 60', color: '#84CC16', description: 'Acceptable background' },
        { label: 'Moderate', rangeText: '61 – 90', color: '#F59E0B', description: 'Visible light haze' },
        { label: 'Poor', rangeText: '91 – 120', color: '#F97316', description: 'Elevated combustion particulate' },
        { label: 'Very Poor', rangeText: '121 – 250', color: '#EF4444', description: 'Dense particulate smog' },
        { label: 'Severe', rangeText: '250+', color: '#7F1D1D', description: 'Hazardous air column' },
      ],
    },
  },
  pm10: {
    id: 'pm10',
    label: 'PM10',
    fullName: 'Coarse Particulate Matter (≤10 µm)',
    unit: 'µg/m³',
    chemicalFormula: 'PM₁₀',
    description: 'Inhalable coarse particles including mechanically suspended road dust, construction fly ash, and silica.',
    legend: {
      title: 'PM10 Concentration Thresholds (µg/m³):',
      unit: 'µg/m³',
      ranges: [
        { label: 'Good', rangeText: '0 – 50', color: '#10B981', description: 'Clean atmosphere' },
        { label: 'Satisfactory', rangeText: '51 – 100', color: '#84CC16', description: 'Moderate dust' },
        { label: 'Moderate', rangeText: '101 – 250', color: '#F59E0B', description: 'Dry fugitive dust' },
        { label: 'Poor', rangeText: '251 – 350', color: '#F97316', description: 'Heavy dust load' },
        { label: 'Very Poor', rangeText: '351 – 430', color: '#EF4444', description: 'Severe suspended particulate' },
        { label: 'Severe', rangeText: '430+', color: '#7F1D1D', description: 'Extreme dust storm conditions' },
      ],
    },
  },
  no2: {
    id: 'no2',
    label: 'NO2',
    fullName: 'Nitrogen Dioxide',
    unit: 'µg/m³',
    chemicalFormula: 'NO₂',
    description: 'Toxic reactive trace gas primarily emitted by high-temperature combustion in diesel/petrol vehicles and thermal plants.',
    legend: {
      title: 'NO2 Concentration Thresholds (µg/m³):',
      unit: 'µg/m³',
      ranges: [
        { label: 'Good', rangeText: '0 – 40', color: '#10B981', description: 'Clean troposphere' },
        { label: 'Satisfactory', rangeText: '41 – 80', color: '#84CC16', description: 'Normal urban transit' },
        { label: 'Moderate', rangeText: '81 – 180', color: '#F59E0B', description: 'Traffic corridor accumulation' },
        { label: 'Poor', rangeText: '181 – 280', color: '#F97316', description: 'Airway irritation risk' },
        { label: 'Very Poor', rangeText: '281 – 400', color: '#EF4444', description: 'Acute bronchial distress' },
        { label: 'Severe', rangeText: '400+', color: '#7F1D1D', description: 'Extreme chemical smog' },
      ],
    },
  },
  so2: {
    id: 'so2',
    label: 'SO2',
    fullName: 'Sulphur Dioxide',
    unit: 'µg/m³',
    chemicalFormula: 'SO₂',
    description: 'Pungent precursor gas generated by coal combustion and metallurgical smelting.',
    legend: {
      title: 'SO2 Concentration Thresholds (µg/m³):',
      unit: 'µg/m³',
      ranges: [
        { label: 'Good', rangeText: '0 – 40', color: '#10B981', description: 'Negligible sulfur' },
        { label: 'Satisfactory', rangeText: '41 – 80', color: '#84CC16', description: 'Background sulfur' },
        { label: 'Moderate', rangeText: '81 – 380', color: '#F59E0B', description: 'Industrial plume buffer' },
        { label: 'Poor', rangeText: '381 – 800', color: '#F97316', description: 'Noxious industrial emissions' },
        { label: 'Very Poor', rangeText: '801 – 1600', color: '#EF4444', description: 'Acid precursor saturation' },
        { label: 'Severe', rangeText: '1600+', color: '#7F1D1D', description: 'Hazardous sulfur plume' },
      ],
    },
  },
  co: {
    id: 'co',
    label: 'CO',
    fullName: 'Carbon Monoxide',
    unit: 'mg/m³',
    chemicalFormula: 'CO',
    description: 'Colorless, odorless asphyxiant gas from incomplete combustion, forming carboxyhemoglobin.',
    legend: {
      title: 'CO Concentration Thresholds (mg/m³):',
      unit: 'mg/m³',
      ranges: [
        { label: 'Good', rangeText: '0.0 – 1.0', color: '#10B981', description: 'Safe background' },
        { label: 'Satisfactory', rangeText: '1.1 – 2.0', color: '#84CC16', description: 'Mild combustion' },
        { label: 'Moderate', rangeText: '2.1 – 10.0', color: '#F59E0B', description: 'Street-level exhaust' },
        { label: 'Poor', rangeText: '10.1 – 17.0', color: '#F97316', description: 'Stagnant traffic canyon' },
        { label: 'Very Poor', rangeText: '17.1 – 34.0', color: '#EF4444', description: 'Dangerous oxygen displacement' },
        { label: 'Severe', rangeText: '34.0+', color: '#7F1D1D', description: 'Lethal exposure hazard' },
      ],
    },
  },
  o3: {
    id: 'o3',
    label: 'O3',
    fullName: 'Ground-Level Ozone',
    unit: 'µg/m³',
    chemicalFormula: 'O₃',
    description: 'Secondary photochemical oxidant formed by sunlight reacting with NOx and VOCs.',
    legend: {
      title: 'O3 Concentration Thresholds (µg/m³):',
      unit: 'µg/m³',
      ranges: [
        { label: 'Good', rangeText: '0 – 50', color: '#10B981', description: 'Clean atmospheric state' },
        { label: 'Satisfactory', rangeText: '51 – 100', color: '#84CC16', description: 'Typical daytime ozone' },
        { label: 'Moderate', rangeText: '101 – 168', color: '#F59E0B', description: 'Photochemical summer smog' },
        { label: 'Poor', rangeText: '169 – 208', color: '#F97316', description: 'Lung epithelial irritation' },
        { label: 'Very Poor', rangeText: '209 – 748', color: '#EF4444', description: 'Severe airway hyperreactivity' },
        { label: 'Severe', rangeText: '748+', color: '#7F1D1D', description: 'Extreme oxidant danger' },
      ],
    },
  },
};
