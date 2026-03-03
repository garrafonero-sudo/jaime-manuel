import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface AnalysisResult {
  mexicoImplications: {
    economic: string;
    diplomatic: string;
    social: string;
    summary: string;
  };
  actors: Array<{
    name: string;
    type: "Estatal" | "No Estatal" | "Organismo Internacional" | "Figura Política" | "ONG";
    role: string;
    influence: "Baja" | "Media" | "Alta" | "Crítica";
    stance: string;
  }>;
  countryStances: Array<{
    country: string;
    stance: string;
    keyActions: string[];
    riskLevel: "Low" | "Medium" | "High" | "Critical";
    coordinates: { lat: number; lng: number };
  }>;
  historicalContext: Array<{
    date: string;
    event: string;
    impact: string;
    mexicoImplication: string;
  }>;
  breakingNews: Array<{
    title: string;
    summary: string;
    source: string;
    url: string;
    urgency: "High" | "Critical";
    impactLevel: "High" | "Extreme";
  }>;
  expertAnalyses: Array<{
    expertName: string;
    title: string;
    opinion: string;
    source: string;
    date: string;
  }>;
  powerFields: {
    political: { analysis: string; impactLevel: "Low" | "Medium" | "High" | "Critical" };
    economic: { analysis: string; impactLevel: "Low" | "Medium" | "High" | "Critical" };
    social: { analysis: string; impactLevel: "Low" | "Medium" | "High" | "Critical" };
    military: { analysis: string; impactLevel: "Low" | "Medium" | "High" | "Critical" };
    diplomatic: { analysis: string; impactLevel: "Low" | "Medium" | "High" | "Critical" };
    technological: { analysis: string; impactLevel: "Low" | "Medium" | "High" | "Critical" };
    environmental: { analysis: string; impactLevel: "Low" | "Medium" | "High" | "Critical" };
    media: { analysis: string; impactLevel: "Low" | "Medium" | "High" | "Critical" };
  };
  casualtyReport: {
    data: Array<{
      country: string;
      deaths: string;
      context: string;
      source: string;
      severity: "High" | "Severe" | "Extreme";
    }>;
    lastUpdate: string;
    totalEstimated: string;
  };
  militaryTechnicalAnalysis: {
    narrative: string;
    strategicFactors: string[];
    operationalConclusion: string;
  };
  coyunturalAnalysis: {
    generalNarrative: string;
    politicalImpact: string;
    economicImpact: string;
    socialImpact: string;
    militaryNavalImpact: string;
    humanitarianImpact: string;
    strategicFactors: string[];
    operationalConclusion: string;
    trendData: Array<{
      date: string;
      oilPrice: number;
      riskIndex: number;
      exchangeRate: number;
    }>;
  };
  geoStrategicAnalysis: {
    global: string;
    regional: string;
    local: string;
    talaStrategic: {
      chokepoints: string;
      navalProjection: string;
      maritimeTradeImpact: string;
    };
    geopoliticalShifts: string;
    resourceSecurity: string;
    mexicoStrategicPosition: string;
  };
  geospatialIntelligence: Array<{
    location: string;
    description: string;
    coordinates: string;
    latitude: number;
    longitude: number;
    satelliteAnalysis: string;
    additionalResources?: Array<{ title: string; url: string }>;
  }>;
  lastUpdated: string;
}

export async function analyzeConflict(): Promise<AnalysisResult> {
  const prompt = `Analiza en tiempo real el conflicto actual que involucra a Irán (marzo 2026). 
  TODA LA RESPUESTA DEBE ESTAR EN ESPAÑOL.
  Proporciona un análisis de ALTO IMPACTO y RIGOR EXTREMO con los siguientes puntos:
  1. Implicaciones específicas para México considerando estrictamente los 8 CAMPOS DEL PODER NACIONAL (Político, Económico, Social, Militar, Diplomático, Tecnológico, Ambiental y Mediático/Psicológico).
  2. ACTORES QUE INCIDEN: Identifica y detalla todos los actores clave (Estados, grupos no estatales, organismos internacionales, figuras políticas, ONGs) que participan o influyen en el conflicto.
  3. Postura país por país de una lista EXTENSA de involucrados y afectados. DEBES INCLUIR COORDENADAS (lat, lng) para cada país. INCLUYE AL MENOS 20 PAÍSES/ACTORES:
     - Irán, Israel, EE.UU.
     - Vecinos directos y regionales: Irak, Arabia Saudita, Emiratos Árabes Unidos, Pakistán, Turquía, Jordania, Líbano, Siria, Egipto, Qatar, Kuwait.
     - Actores globales y de apoyo: Reino Unido, Yemen (Houthis), Rusia, China, Francia, Alemania, Unión Europea, Corea del Norte.
     - Países con intereses específicos o afectados por rutas comerciales: India, Japón, Corea del Sur.
     - MÉXICO (¡OBLIGATORIO! Siempre considera a México y su postura).
  4. Un histórico de los eventos más recientes y significativos (coyuntura de guerra). INCLUYE FECHA Y HORA EXACTA.
  5. NOTICIAS DE ÚLTIMA HORA (Breaking News): Identifica eventos de ALTO IMPACTO y ACTUALIZADOS AL DÍA DE HOY. Incluye un link/URL real o de búsqueda para supervisar la noticia.
  6. ANÁLISIS PROSPECTIVO DE EXPERTOS: Opinión reciente de HASTA 10 EXPERTOS en geopolítica. Incluye la fecha de su comentario.
  7. CAMPOS DEL PODER NACIONAL (MÉXICO): Analiza profundamente los campos Político, Económico, Social, Militar, Diplomático, Tecnológico, Ambiental y Mediático. Proporciona una evaluación estratégica para cada uno y clasifica el nivel de impacto (Low/Medium/High/Critical).
  8. REPORTE DE BAJAS (CASUALTY REPORT) SEVERO: Sé extremadamente riguroso y detallado. Busca información de bajas en TODOS los países implicados. Especifica DÓNDE y POR QUÉ ocurrieron (contexto periodístico). Clasifica la severidad. Incluye un total estimado global.
  9. ANÁLISIS COYUNTURAL INTEGRAL AMPLIADO: No te limites a lo militar/naval. Analiza profundamente las dimensiones Política, Económica, Social, Humanitaria y Militar/Naval. 
     - Analiza la coyuntura específica para México en todas estas dimensiones.
     - Proporciona datos de TENDENCIA para los últimos 7 días.
  10. ANÁLISIS GEOESTRATÉGICO Y TALAESTRATÉGICO AMPLIADO: 
     - Repercusiones GLOBAL, REGIONAL y LOCAL.
     - ANÁLISIS TALAESTRATÉGICO: Detalla el impacto en puntos de estrangulamiento (Estrecho de Ormuz, Bab-el-Mandeb, Canal de Suez), proyección de poder naval y afectación al comercio marítimo.
     - CAMBIOS GEOPOLÍTICOS: Analiza desplazamientos en alianzas y equilibrio de poder global.
     - SEGURIDAD DE RECURSOS: Impacto en seguridad energética y alimentaria.
     - POSICIÓN ESTRATÉGICA DE MÉXICO: Análisis profundo de la posición de México en este nuevo tablero.
  11. INTELIGENCIA GEOSPEACIAL (GEOINT): 3-4 puntos críticos con coordenadas y análisis satelital.
  
  Responde estrictamente en formato JSON con la siguiente estructura:
  {
    "mexicoImplications": { "economic": "...", "diplomatic": "...", "social": "...", "summary": "..." },
    "actors": [
      { "name": "...", "type": "Estatal/No Estatal/Organismo Internacional", "role": "...", "influence": "Baja/Media/Alta/Crítica", "stance": "..." }
    ],
    "countryStances": [
      { "country": "...", "stance": "...", "keyActions": ["..."], "riskLevel": "Low/Medium/High/Critical", "coordinates": { "lat": 0.0, "lng": 0.0 } }
    ],
    "historicalContext": [ { "date": "YYYY-MM-DD HH:mm", "event": "...", "impact": "...", "mexicoImplication": "..." } ],
    "breakingNews": [ { "title": "...", "summary": "...", "source": "...", "url": "...", "urgency": "High/Critical", "impactLevel": "High/Extreme" } ],
    "expertAnalyses": [ { "expertName": "...", "title": "...", "opinion": "...", "source": "...", "date": "YYYY-MM-DD" } ],
    "powerFields": { 
      "political": { "analysis": "...", "impactLevel": "Low/Medium/High/Critical" },
      "economic": { "analysis": "...", "impactLevel": "Low/Medium/High/Critical" },
      "social": { "analysis": "...", "impactLevel": "Low/Medium/High/Critical" },
      "military": { "analysis": "...", "impactLevel": "Low/Medium/High/Critical" },
      "diplomatic": { "analysis": "...", "impactLevel": "Low/Medium/High/Critical" },
      "technological": { "analysis": "...", "impactLevel": "Low/Medium/High/Critical" },
      "environmental": { "analysis": "...", "impactLevel": "Low/Medium/High/Critical" },
      "media": { "analysis": "...", "impactLevel": "Low/Medium/High/Critical" }
    },
    "casualtyReport": {
      "data": [ { "country": "...", "deaths": "...", "context": "...", "source": "...", "severity": "High/Severe/Extreme" } ],
      "lastUpdate": "YYYY-MM-DD HH:mm",
      "totalEstimated": "..."
    },
    "militaryTechnicalAnalysis": { "narrative": "...", "strategicFactors": ["..."], "operationalConclusion": "..." },
    "coyunturalAnalysis": {
      "generalNarrative": "...",
      "politicalImpact": "...",
      "economicImpact": "...",
      "socialImpact": "...",
      "militaryNavalImpact": "...",
      "humanitarianImpact": "...",
      "strategicFactors": ["..."],
      "operationalConclusion": "...",
      "trendData": [ { "date": "DD/MM", "oilPrice": 0.0, "riskIndex": 0, "exchangeRate": 0.0 } ]
    },
    "geoStrategicAnalysis": { 
      "global": "...", 
      "regional": "...", 
      "local": "...",
      "talaStrategic": {
        "chokepoints": "...",
        "navalProjection": "...",
        "maritimeTradeImpact": "..."
      },
      "geopoliticalShifts": "...",
      "resourceSecurity": "...",
      "mexicoStrategicPosition": "..."
    },
    "geospatialIntelligence": [ { "location": "...", "description": "...", "coordinates": "...", "latitude": 0.0, "longitude": 0.0, "satelliteAnalysis": "...", "additionalResources": [] } ]
  }`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
      },
    });

    const text = response.text || "{}";
    const data = JSON.parse(text);
    
    return {
      ...data,
      lastUpdated: new Date().toLocaleString('es-MX'),
    };
  } catch (error) {
    console.error("Error analyzing conflict:", error);
    throw error;
  }
}

export async function searchNews(query: string): Promise<AnalysisResult['breakingNews']> {
  const prompt = `Busca noticias recientes y relevantes sobre "${query}" relacionadas con el conflicto de Irán y su impacto global o en México.
  Identifica al menos 5 noticias clave.
  
  Responde estrictamente en formato JSON con la siguiente estructura (array de objetos):
  [
    { 
      "title": "...", 
      "summary": "...", 
      "source": "...", 
      "urgency": "High/Critical", 
      "impactLevel": "High/Extreme" 
    }
  ]`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
      },
    });

    const text = response.text || "[]";
    return JSON.parse(text);
  } catch (error) {
    console.error("Error searching news:", error);
    return [];
  }
}

export async function getDailyNewsHistory(): Promise<AnalysisResult['breakingNews']> {
  const prompt = `Genera un historial de las noticias más relevantes del día de hoy relacionadas con el conflicto de Irán y la geopolítica global.
  Incluye al menos 5 eventos significativos que hayan ocurrido en las últimas 24 horas.
  
  Responde estrictamente en formato JSON con la siguiente estructura (array de objetos):
  [
    { 
      "title": "...", 
      "summary": "...", 
      "source": "...", 
      "urgency": "High/Critical", 
      "impactLevel": "High/Extreme" 
    }
  ]`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
      },
    });

    const text = response.text || "[]";
    return JSON.parse(text);
  } catch (error) {
    console.error("Error fetching daily history:", error);
    return [];
  }
}

export async function searchGeoint(query: string): Promise<{ text: string, links: Array<{ title: string, url: string }> }> {
  const prompt = `Proporciona información geoespacial, estratégica y de ubicación sobre: "${query}".
  Incluye coordenadas relevantes, análisis de la zona, y puntos de interés.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleMaps: {} }],
      },
    });

    const text = response.text || "";
    const links: Array<{ title: string, url: string }> = [];
    
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (chunks) {
      chunks.forEach((chunk: any) => {
        if (chunk.maps?.uri) {
          links.push({ title: chunk.maps.title || "Ver en Google Maps", url: chunk.maps.uri });
        }
        if (chunk.maps?.placeAnswerSources?.reviewSnippets) {
          chunk.maps.placeAnswerSources.reviewSnippets.forEach((snippet: any) => {
            if (snippet.uri) {
              links.push({ title: "Reseña", url: snippet.uri });
            }
          });
        }
      });
    }

    return { text, links };
  } catch (error) {
    console.error("Error searching GEOINT:", error);
    return { text: "Error al obtener información geoespacial.", links: [] };
  }
}
