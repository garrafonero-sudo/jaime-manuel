import { useState, useEffect, useRef } from 'react';
import { 
  Globe, 
  AlertTriangle, 
  TrendingUp, 
  History, 
  Flag, 
  RefreshCw, 
  ShieldAlert,
  ChevronRight,
  Zap,
  Link,
  ExternalLink,
  Calendar,
  ArrowRight,
  MapPin,
  Activity,
  UserCheck,
  LineChart as LineChartIcon,
  Scale,
  Skull,
  Play,
  Video,
  X as CloseIcon,
  FileText,
  Download,
  User,
  Clock,
  Shield,
  Upload
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { analyzeConflict, AnalysisResult, searchNews, getDailyNewsHistory } from './services/analysisService';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [data, setData] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'mexico' | 'countries' | 'history' | 'news' | 'expert' | 'power' | 'military' | 'geostrategy' | 'geoint' | 'actors'>('mexico');
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [showSkyworkPrompt, setShowSkyworkPrompt] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [newNewsNotification, setNewNewsNotification] = useState<{ title: string, urgency: string } | null>(null);
  const [riskChangeNotification, setRiskChangeNotification] = useState<{ country: string, oldRisk: string, newRisk: string } | null>(null);
  const [newsSearchTerm, setNewsSearchTerm] = useState('');
  const [trendDateRange, setTrendDateRange] = useState<{ start: string; end: string }>({ start: '', end: '' });
  const [webSearchResults, setWebSearchResults] = useState<AnalysisResult['breakingNews']>([]);
  const [dailyHistory, setDailyHistory] = useState<AnalysisResult['breakingNews']>([]);
  const [isSearchingWeb, setIsSearchingWeb] = useState(false);
  const [showWebResults, setShowWebResults] = useState(false);
  const lastNewsTitles = useRef<Set<string>>(new Set());
  const prevRiskLevels = useRef<Record<string, string>>({});

  const handleWebSearch = async (queryOverride?: string) => {
    const query = queryOverride || newsSearchTerm;
    if (!query.trim()) return;
    setIsSearchingWeb(true);
    setShowWebResults(true);
    try {
      const results = await searchNews(query);
      setWebSearchResults(results);
    } catch (error) {
      console.error("Error searching web:", error);
    } finally {
      setIsSearchingWeb(false);
    }
  };

  const addNewsToAnalysis = (newsItem: AnalysisResult['breakingNews'][0]) => {
    if (!data) return;
    const newNews = { ...newsItem, source: `${newsItem.source} (Web)` };
    setData({
      ...data,
      breakingNews: [newNews, ...data.breakingNews]
    });
    setWebSearchResults(prev => prev.filter(item => item.title !== newsItem.title));
    setNewNewsNotification({ title: newNews.title, urgency: newNews.urgency });
    setTimeout(() => setNewNewsNotification(null), 5000);
  };

  const handleFileImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === 'application/pdf') {
      setIsUploading(true);
      // Simulate processing
      setTimeout(() => {
        setUploadedFile(file.name);
        setIsUploading(false);
      }, 1500);
    } else if (file) {
      alert('Por favor, selecciona un archivo PDF válido.');
    }
  };

  const triggerFileInput = () => {
    document.getElementById('pdf-import-input')?.click();
  };

  const skyworkPrompt = data ? `Actúa como un experto en geopolítica y diseño de presentaciones de alto nivel. 
Elabora una estructura detallada para una presentación ejecutiva sobre el conflicto Irán 2026 con los siguientes datos:
1. Resumen Ejecutivo: ${data?.mexicoImplications?.summary || ''}
2. Posturas Globales: ${data?.countryStances?.map(c => `${c.country}: ${c.stance}`).join('; ') || ''}
3. Implicaciones para México: Económicas (${data?.mexicoImplications?.economic || ''}), Diplomáticas (${data?.mexicoImplications?.diplomatic || ''})
4. Análisis de Poder Nacional de México: Político (${data?.powerFields?.political || ''}), Militar (${data?.powerFields?.military || ''})
5. Cronología Crítica: ${data?.historicalContext?.map(h => `${h.date}: ${h.event}`).join(' | ') || ''}

Instrucciones de diseño:
- Usa un estilo minimalista y profesional.
- Esquema de colores: Guinda institucional, Dorado y Verde Esmeralda.
- Incluye diapositivas específicas para Europa, Corea del Norte y el impacto multidimensional en México.` : '';

  const generatePDF = async () => {
    if (!data) return;
    setIsGeneratingPDF(true);
    
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      
      const drawWatermark = (doc: jsPDF) => {
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        
        // Save current state
        doc.saveGraphicsState();
        
        // Set transparency
        const gState = new (doc as any).GState({ opacity: 0.05 });
        (doc as any).setGState(gState);
        
        doc.setTextColor(150, 150, 150);
        doc.setFontSize(100);
        doc.setFont('helvetica', 'bold');
        doc.text('CESNAV', pageWidth / 2, pageHeight * 0.75, {
          align: 'center',
          angle: 45
        });
        
        // Restore state
        doc.restoreGraphicsState();
      };

      // Header
      doc.setFillColor(98, 17, 50); // Guinda
      doc.rect(0, 0, pageWidth, 40, 'F');
      
      doc.setTextColor(188, 149, 92); // Dorado
      doc.setFontSize(22);
      doc.setFont('helvetica', 'bold');
      doc.text('CESNAV: INTELIGENCIA ESTRATÉGICA', 15, 20);
      
      doc.setFontSize(10);
      doc.text('REPORTE DE MONITOREO GEOPOLÍTICO GLOBAL', 15, 30);
      doc.text(`FECHA DE EMISIÓN: ${data.lastUpdated}`, pageWidth - 15, 30, { align: 'right' });
      
      let currentY = 50;

      // Section: Mexico Implications
      doc.setTextColor(98, 17, 50);
      doc.setFontSize(16);
      doc.text('1. IMPLICACIONES PARA MÉXICO', 15, currentY);
      currentY += 10;
      
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text('Resumen Ejecutivo:', 15, currentY);
      currentY += 7;
      doc.setFont('helvetica', 'normal');
      const summaryLines = doc.splitTextToSize(data.mexicoImplications.summary, pageWidth - 30);
      doc.text(summaryLines, 15, currentY);
      currentY += (summaryLines.length * 5) + 10;

      // Table: Specific Impacts
      autoTable(doc, {
        startY: currentY,
        didDrawPage: () => drawWatermark(doc),
        head: [['Campo', 'Análisis de Impacto']],
        body: [
          ['Económico', data.mexicoImplications.economic],
          ['Diplomático', data.mexicoImplications.diplomatic],
          ['Social', data.mexicoImplications.social]
        ],
        headStyles: { fillColor: [98, 17, 50], textColor: [188, 149, 92] },
        styles: { fontSize: 10 }
      });
      currentY = (doc as any).lastAutoTable.finalY + 15;

      // Section: Actors
      if (currentY > 250) {
        doc.addPage();
        currentY = 20;
      }
      doc.setTextColor(98, 17, 50);
      doc.setFontSize(16);
      doc.text('2. ACTORES QUE INCIDEN', 15, currentY);
      currentY += 10;

      autoTable(doc, {
        startY: currentY,
        didDrawPage: () => drawWatermark(doc),
        head: [['Nombre', 'Tipo', 'Rol', 'Influencia', 'Postura']],
        body: data.actors.map(a => [a.name, a.type, a.role, a.influence, a.stance]),
        headStyles: { fillColor: [98, 17, 50], textColor: [188, 149, 92] },
        styles: { fontSize: 9 }
      });
      currentY = (doc as any).lastAutoTable.finalY + 15;

      // Section: Power Fields
      if (currentY > 250) {
        doc.addPage();
        currentY = 20;
      }
      doc.setTextColor(98, 17, 50);
      doc.setFontSize(16);
      doc.text('3. CAMPOS DEL PODER NACIONAL', 15, currentY);
      currentY += 10;
      
      autoTable(doc, {
        startY: currentY,
        didDrawPage: () => drawWatermark(doc),
        head: [['Campo del Poder', 'Evaluación Estratégica']],
        body: [
          ['Político', `${data.powerFields.political.analysis} (Impacto: ${data.powerFields.political.impactLevel})`],
          ['Económico', `${data.powerFields.economic.analysis} (Impacto: ${data.powerFields.economic.impactLevel})`],
          ['Social', `${data.powerFields.social.analysis} (Impacto: ${data.powerFields.social.impactLevel})`],
          ['Militar', `${data.powerFields.military.analysis} (Impacto: ${data.powerFields.military.impactLevel})`],
          ['Diplomático', `${data.powerFields.diplomatic.analysis} (Impacto: ${data.powerFields.diplomatic.impactLevel})`],
          ['Tecnológico', `${data.powerFields.technological.analysis} (Impacto: ${data.powerFields.technological.impactLevel})`],
          ['Ambiental', `${data.powerFields.environmental.analysis} (Impacto: ${data.powerFields.environmental.impactLevel})`],
          ['Mediático', `${data.powerFields.media.analysis} (Impacto: ${data.powerFields.media.impactLevel})`]
        ],
        headStyles: { fillColor: [98, 17, 50], textColor: [188, 149, 92] },
        styles: { fontSize: 10 }
      });
      currentY = (doc as any).lastAutoTable.finalY + 15;

      // New Page for News and History
      doc.addPage();
      currentY = 20;

      doc.setTextColor(98, 17, 50);
      doc.setFontSize(16);
      doc.text('3. ALERTAS CRÍTICAS Y NOTICIAS', 15, currentY);
      currentY += 10;

      autoTable(doc, {
        startY: currentY,
        didDrawPage: () => drawWatermark(doc),
        head: [['Título', 'Resumen', 'Urgencia', 'Fuente']],
        body: data.breakingNews.map(n => [n.title, n.summary, n.urgency, n.source]),
        headStyles: { fillColor: [98, 17, 50], textColor: [188, 149, 92] },
        styles: { fontSize: 9 }
      });
      currentY = (doc as any).lastAutoTable.finalY + 15;

      if (currentY > 250) {
        doc.addPage();
        currentY = 20;
      }
      doc.setTextColor(98, 17, 50);
      doc.setFontSize(16);
      doc.text('4. CRONOLOGÍA DE EVENTOS', 15, currentY);
      currentY += 10;

      autoTable(doc, {
        startY: currentY,
        didDrawPage: () => drawWatermark(doc),
        head: [['Fecha', 'Evento', 'Impacto Global', 'Impacto México']],
        body: data.historicalContext.map(h => [h.date, h.event, h.impact, h.mexicoImplication]),
        headStyles: { fillColor: [98, 17, 50], textColor: [188, 149, 92] },
        styles: { fontSize: 8 }
      });
      currentY = (doc as any).lastAutoTable.finalY + 15;

      // Section: Global Stances
      doc.addPage();
      currentY = 20;
      doc.setTextColor(98, 17, 50);
      doc.setFontSize(16);
      doc.text('5. POSTURAS GLOBALES Y RIESGO', 15, currentY);
      currentY += 10;

      autoTable(doc, {
        startY: currentY,
        didDrawPage: () => drawWatermark(doc),
        head: [['País', 'Postura', 'Acciones Clave', 'Riesgo']],
        body: data.countryStances.map(c => [c.country, c.stance, c.keyActions.join(', '), c.riskLevel]),
        headStyles: { fillColor: [98, 17, 50], textColor: [188, 149, 92] },
        styles: { fontSize: 8 }
      });
      currentY = (doc as any).lastAutoTable.finalY + 15;

      // Section: Expert Prospective Analysis
      if (currentY > 240) {
        doc.addPage();
        currentY = 20;
      }
      doc.setTextColor(98, 17, 50);
      doc.setFontSize(16);
      doc.text('6. ANÁLISIS PROSPECTIVO (EXPERTO)', 15, currentY);
      currentY += 10;

      doc.setTextColor(0, 0, 0);
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text(`${data.expertAnalysis.expertName} - ${data.expertAnalysis.title}`, 15, currentY);
      currentY += 7;
      doc.setFont('helvetica', 'italic');
      const opinionLines = doc.splitTextToSize(`"${data.expertAnalysis.opinion}"`, pageWidth - 30);
      doc.text(opinionLines, 15, currentY);
      currentY += (opinionLines.length * 5) + 5;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.text(`Fuente: ${data.expertAnalysis.source}`, 15, currentY);
      currentY += 15;

      // Section: Casualty Report
      if (currentY > 240) {
        doc.addPage();
        currentY = 20;
      }
      doc.setTextColor(98, 17, 50);
      doc.setFontSize(16);
      doc.text('7. REPORTE DE BAJAS (CASUALTY REPORT)', 15, currentY);
      currentY += 7;
      doc.setFontSize(9);
      doc.setTextColor(100, 100, 100);
      doc.text(`Última actualización: ${data.casualtyReport.lastUpdate} | Total Estimado Global: ${data.casualtyReport.totalEstimated}`, 15, currentY);
      currentY += 10;

      autoTable(doc, {
        startY: currentY,
        didDrawPage: () => drawWatermark(doc),
        head: [['País', 'Bajas Reportadas', 'Severidad', 'Contexto (Dónde/Por qué)', 'Fuente']],
        body: data.casualtyReport.data.map(c => [c.country, c.deaths, c.severity, c.context, c.source]),
        headStyles: { fillColor: [98, 17, 50], textColor: [188, 149, 92] },
        styles: { fontSize: 8 },
        columnStyles: {
          3: { cellWidth: 80 } // Give more space to context
        }
      });
      currentY = (doc as any).lastAutoTable.finalY + 15;

      // Section: Coyuntural Analysis
      doc.addPage();
      currentY = 20;
      doc.setTextColor(98, 17, 50);
      doc.setFontSize(16);
      doc.text('8. ANÁLISIS COYUNTURAL INTEGRAL', 15, currentY);
      currentY += 10;

      doc.setTextColor(0, 0, 0);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'italic');
      const narrativeLines = doc.splitTextToSize(`"${data.coyunturalAnalysis.generalNarrative}"`, pageWidth - 30);
      doc.text(narrativeLines, 15, currentY);
      currentY += (narrativeLines.length * 5) + 10;

      autoTable(doc, {
        startY: currentY,
        didDrawPage: () => drawWatermark(doc),
        head: [['Dimensión', 'Análisis de Impacto']],
        body: [
          ['Político', data.coyunturalAnalysis.politicalImpact],
          ['Económico', data.coyunturalAnalysis.economicImpact],
          ['Social', data.coyunturalAnalysis.socialImpact],
          ['Humanitario', data.coyunturalAnalysis.humanitarianImpact],
          ['Militar/Naval', data.coyunturalAnalysis.militaryNavalImpact]
        ],
        headStyles: { fillColor: [98, 17, 50], textColor: [188, 149, 92] },
        styles: { fontSize: 9 }
      });
      currentY = (doc as any).lastAutoTable.finalY + 10;

      doc.setFont('helvetica', 'bold');
      doc.text('Factores Estratégicos Clave:', 15, currentY);
      currentY += 7;
      doc.setFont('helvetica', 'normal');
      data.coyunturalAnalysis.strategicFactors.forEach(point => {
        const pointLines = doc.splitTextToSize(`• ${point}`, pageWidth - 35);
        doc.text(pointLines, 20, currentY);
        currentY += (pointLines.length * 5) + 2;
      });
      currentY += 5;

      doc.setFont('helvetica', 'bold');
      doc.text('Conclusión Operacional:', 15, currentY);
      currentY += 7;
      doc.setFont('helvetica', 'italic');
      const conclusionLines = doc.splitTextToSize(data.coyunturalAnalysis.operationalConclusion, pageWidth - 30);
      doc.text(conclusionLines, 15, currentY);
      currentY += 20;

      // Section: Geo-strategic Analysis
      if (currentY > 240) {
        doc.addPage();
        currentY = 20;
      }
      doc.setTextColor(98, 17, 50);
      doc.setFontSize(16);
      doc.text('9. ANÁLISIS GEOESTRATÉGICO Y TALAESTRATÉGICO', 15, currentY);
      currentY += 10;

      autoTable(doc, {
        startY: currentY,
        didDrawPage: () => drawWatermark(doc),
        head: [['Nivel / Dimensión', 'Análisis de Repercusiones']],
        body: [
          ['Global', data.geoStrategicAnalysis.global],
          ['Regional', data.geoStrategicAnalysis.regional],
          ['Local (México)', data.geoStrategicAnalysis.local],
          ['Talaestratégico (Chokepoints)', data.geoStrategicAnalysis.talaStrategic.chokepoints],
          ['Proyección Naval', data.geoStrategicAnalysis.talaStrategic.navalProjection],
          ['Comercio Marítimo', data.geoStrategicAnalysis.talaStrategic.maritimeTradeImpact],
          ['Desplazamientos Geopolíticos', data.geoStrategicAnalysis.geopoliticalShifts],
          ['Seguridad de Recursos', data.geoStrategicAnalysis.resourceSecurity],
          ['Posición Estratégica México', data.geoStrategicAnalysis.mexicoStrategicPosition]
        ],
        headStyles: { fillColor: [98, 17, 50], textColor: [188, 149, 92] },
        styles: { fontSize: 9 }
      });
      currentY = (doc as any).lastAutoTable.finalY + 15;

      // Section: GEOINT
      doc.addPage();
      currentY = 20;
      doc.setTextColor(98, 17, 50);
      doc.setFontSize(16);
      doc.text('10. INTELIGENCIA GEOSPEACIAL (GEOINT)', 15, currentY);
      currentY += 10;

      data.geospatialIntelligence.forEach((item, idx) => {
        if (currentY > 240) {
          doc.addPage();
          currentY = 20;
        }
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text(`${idx + 1}. ${item.location} (${item.coordinates})`, 15, currentY);
        currentY += 7;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        const descLines = doc.splitTextToSize(item.description, pageWidth - 30);
        doc.text(descLines, 15, currentY);
        currentY += (descLines.length * 5) + 5;
        doc.setFont('helvetica', 'italic');
        const analysisLines = doc.splitTextToSize(`Análisis Técnico: ${item.satelliteAnalysis}`, pageWidth - 30);
        doc.text(analysisLines, 15, currentY);
        currentY += (analysisLines.length * 5) + 5;

        doc.setFont('helvetica', 'bold');
        doc.setTextColor(0, 0, 255);
        doc.text(`Mapa: https://www.google.com/maps/search/?api=1&query=${item.latitude},${item.longitude}`, 15, currentY);
        currentY += 7;

        if (item.additionalResources && item.additionalResources.length > 0) {
          doc.setFont('helvetica', 'normal');
          doc.setTextColor(100, 100, 100);
          const resText = item.additionalResources.map(r => `${r.title}: ${r.url}`).join(' | ');
          const resLines = doc.splitTextToSize(`Recursos: ${resText}`, pageWidth - 30);
          doc.text(resLines, 15, currentY);
          currentY += (resLines.length * 5) + 10;
        } else {
          currentY += 5;
        }
      });

      // Final Watermark Check for all pages (ensures first page and any manual pages have it)
      const totalPages = doc.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        drawWatermark(doc);
      }

      doc.save(`Reporte_Estrategico_CESNAV_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (err) {
      console.error('Error generating PDF:', err);
      alert('Error al generar el PDF');
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const result = await analyzeConflict();
      
      // Check for new breaking news
      if (data && result.breakingNews) {
        const newItems = result.breakingNews.filter(news => !lastNewsTitles.current.has(news.title));
        if (newItems.length > 0) {
          const criticalNews = newItems.find(n => n.urgency === 'Critical') || newItems[0];
          setNewNewsNotification({
            title: criticalNews.title,
            urgency: criticalNews.urgency
          });
          setTimeout(() => setNewNewsNotification(null), 8000);
        }
      }

      // Check for risk level changes
      if (data && result.countryStances) {
        result.countryStances.forEach(stance => {
          const oldRisk = prevRiskLevels.current[stance.country];
          if (oldRisk && oldRisk !== stance.riskLevel) {
            setRiskChangeNotification({
              country: stance.country,
              oldRisk: oldRisk,
              newRisk: stance.riskLevel
            });
            setTimeout(() => setRiskChangeNotification(null), 8000);
          }
          prevRiskLevels.current[stance.country] = stance.riskLevel;
        });
      } else if (result.countryStances) {
        result.countryStances.forEach(stance => {
          prevRiskLevels.current[stance.country] = stance.riskLevel;
        });
      }

      // Update known news titles
      if (result.breakingNews) {
        result.breakingNews.forEach(news => lastNewsTitles.current.add(news.title));
      }

      setData(result);
      
      // Fetch daily history
      const history = await getDailyNewsHistory();
      setDailyHistory(history);

      setError(null);
    } catch (err) {
      setError('Error al obtener el análisis. Por favor, intenta de nuevo.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading && !data) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#0a0a0a] text-slate-100 p-6">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="mb-4"
        >
          <RefreshCw size={48} className="text-[#621132]" />
        </motion.div>
        <h2 className="text-2xl font-serif italic mb-2">Analizando Geopolítica Global</h2>
        <p className="text-slate-500 animate-pulse">Consultando fuentes en tiempo real y procesando implicaciones para México...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-slate-100 font-sans selection:bg-[#621132]/30 watermark-container">
      {/* Watermark */}
      <div className="watermark">CESNAV</div>
      
      {/* Top Branding Bar */}
      <div className="h-1 bg-gradient-to-r from-[#621132] via-[#BC955C] to-[#285C4D] w-full" />
      
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-white/5 bg-black/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#621132] rounded flex items-center justify-center border border-[#BC955C]/30">
              <span className="text-[10px] font-bold text-[#BC955C] leading-none text-center">CES<br/>NAV</span>
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white">INTELIGENCIA <span className="text-[#621132]">ESTRATÉGICA</span></h1>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#BC955C] font-mono">Monitoreo en tiempo real por CESNAV</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="relative hidden md:block">
              <input 
                type="text"
                placeholder="Buscar noticias..."
                value={newsSearchTerm}
                onChange={(e) => setNewsSearchTerm(e.target.value)}
                className="pl-9 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-xs focus:outline-none focus:border-[#BC955C]/50 transition-all w-64"
              />
              <Zap size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#BC955C]" />
              {newsSearchTerm && (
                <button 
                  onClick={() => setNewsSearchTerm('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                >
                  <CloseIcon size={12} />
                </button>
              )}
            </div>
            <input 
              type="file" 
              id="pdf-import-input" 
              accept="application/pdf" 
              className="hidden" 
              onChange={handleFileImport}
            />
            <button 
              onClick={triggerFileInput}
              disabled={isUploading}
              className="hidden lg:flex items-center gap-2 px-4 py-2 bg-white/5 text-[#BC955C] border border-white/10 rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-white/10 transition-colors disabled:opacity-50"
            >
              {isUploading ? <RefreshCw size={14} className="animate-spin" /> : <Upload size={14} />}
              Importar PDF
            </button>
            <button 
              onClick={() => setShowSkyworkPrompt(true)}
              className="hidden lg:flex items-center gap-2 px-4 py-2 bg-[#285C4D] text-white rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-[#285C4D]/90 transition-colors"
            >
              <Zap size={14} />
              Prompt Skywork
            </button>
            <button 
              onClick={generatePDF}
              disabled={loading || isGeneratingPDF}
              className="hidden md:flex items-center gap-2 px-4 py-2 bg-[#BC955C] text-[#621132] rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-[#BC955C]/90 transition-colors disabled:opacity-50"
            >
              {isGeneratingPDF ? <RefreshCw size={14} className="animate-spin" /> : <FileText size={14} />}
              Reporte Estratégico (Prospectiva)
            </button>
            <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-[#621132]/10 border border-[#621132]/20 rounded-full">
              <div className="w-2 h-2 bg-[#621132] rounded-full animate-pulse" />
              <span className="text-xs font-medium text-[#621132]">SISTEMA ACTIVO</span>
            </div>
            <button 
              onClick={fetchData}
              disabled={loading}
              className="p-2 hover:bg-white/10 rounded-full transition-colors disabled:opacity-50"
            >
              <RefreshCw size={18} className={cn(loading && "animate-spin", "text-[#621132]")} />
            </button>
          </div>
        </div>
        
        {/* Upload Confirmation Banner */}
        <AnimatePresence>
          {uploadedFile && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="bg-emerald-50 border-b border-emerald-100 overflow-hidden"
            >
              <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-1 bg-[#285C4D] text-white rounded">
                    <FileText size={12} />
                  </div>
                  <p className="text-xs font-medium text-emerald-700">
                    Archivo <span className="font-bold">"{uploadedFile}"</span> cargado exitosamente para análisis de inteligencia.
                  </p>
                </div>
                <button 
                  onClick={() => setUploadedFile(null)}
                  className="text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <CloseIcon size={14} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Breaking News Ticker */}
      {data?.breakingNews && data.breakingNews.length > 0 && (
        <div className="bg-rose-600 py-3 overflow-hidden whitespace-nowrap shadow-lg">
          <div className="flex animate-marquee">
            {[...data.breakingNews, ...data.breakingNews].map((news, i) => (
              <div key={i} className="flex items-center gap-6 px-12 border-r border-white/20">
                <span className="text-[10px] font-black bg-white text-rose-600 px-2 py-0.5 rounded shadow-sm">BREAKING</span>
                <span className="text-sm font-bold text-white uppercase tracking-wider">{news.title}</span>
                <span className="text-[10px] font-mono text-rose-100 opacity-80">{news.impactLevel === 'Extreme' ? '⚠️ IMPACTO EXTREMO' : '⚠️ ALTO IMPACTO'}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 py-8 relative z-10">
        {/* Hero Section */}
        <section className="mb-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <motion.h2 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-5xl md:text-7xl font-serif italic leading-tight mb-6 text-white"
              >
                Implicaciones para <br />
                <span className="text-[#621132] not-italic font-bold">México</span> en la crisis de Irán.
              </motion.h2>
              <p className="text-xl text-slate-600 max-w-2xl leading-relaxed">
                Análisis de inteligencia estratégica de alto impacto sobre el conflicto en Medio Oriente 
                y su repercusión multidimensional en la soberanía nacional.
              </p>
            </div>
            <div className="flex flex-col justify-end">
              <div className="p-6 bg-white/5 border border-white/10 rounded-2xl shadow-sm">
                <div className="flex items-center gap-2 text-[#621132] mb-2">
                  <Zap size={16} />
                  <span className="text-xs font-bold uppercase tracking-wider">Reporte CESNAV</span>
                </div>
                <p className="text-2xl font-mono font-medium text-white">{data?.lastUpdated}</p>
                <p className="text-sm text-slate-500 mt-2">Sistema de Monitoreo Global de Alta Disponibilidad.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-1 p-1 bg-white/5 rounded-xl mb-8 w-fit border border-white/10">
          <TabButton 
            active={activeTab === 'mexico'} 
            onClick={() => setActiveTab('mexico')}
            icon={<Flag size={16} />}
            label="Impacto México"
          />
          <TabButton 
            active={activeTab === 'actors'} 
            onClick={() => setActiveTab('actors')}
            icon={<UserCheck size={16} />}
            label="Actores"
          />
          <TabButton 
            active={activeTab === 'countries'} 
            onClick={() => setActiveTab('countries')}
            icon={<Globe size={16} />}
            label="Posturas Globales"
          />
          <TabButton 
            active={activeTab === 'history'} 
            onClick={() => setActiveTab('history')}
            icon={<History size={16} />}
            label="Histórico"
          />
          <TabButton 
            active={activeTab === 'news'} 
            onClick={() => setActiveTab('news')}
            icon={<Zap size={16} />}
            label="Alertas Críticas"
          />
          <TabButton 
            active={activeTab === 'expert'} 
            onClick={() => setActiveTab('expert')}
            icon={<UserCheck size={16} />}
            label="Análisis Experto"
          />
          <TabButton 
            active={activeTab === 'power'} 
            onClick={() => setActiveTab('power')}
            icon={<Scale size={16} />}
            label="Poder Nacional"
          />
          <TabButton 
            active={activeTab === 'military'} 
            onClick={() => setActiveTab('military')}
            icon={<ShieldAlert size={16} />}
            label="Análisis Coyuntural"
          />
          <TabButton 
            active={activeTab === 'geostrategy'} 
            onClick={() => setActiveTab('geostrategy')}
            icon={<TrendingUp size={16} />}
            label="Geoestratégico"
          />
          <TabButton 
            active={activeTab === 'geoint'} 
            onClick={() => setActiveTab('geoint')}
            icon={<MapPin size={16} />}
            label="GEOINT"
          />
        </div>

        {/* Content Area */}
        <AnimatePresence mode="wait">
          {activeTab === 'mexico' && (
            <motion.div
              key="mexico"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-12"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <ImpactCard 
                  title="Económico" 
                  content={data?.mexicoImplications?.economic || ''} 
                  icon={<TrendingUp className="text-emerald-400" />}
                  color="emerald"
                />
                <ImpactCard 
                  title="Diplomático" 
                  content={data?.mexicoImplications?.diplomatic || ''} 
                  icon={<Globe className="text-blue-400" />}
                  color="blue"
                />
                <ImpactCard 
                  title="Social" 
                  content={data?.mexicoImplications?.social || ''} 
                  icon={<AlertTriangle className="text-amber-400" />}
                  color="amber"
                />
              </div>

              <div className="p-12 bg-gradient-to-br from-[#621132]/10 to-transparent border border-[#BC955C]/20 rounded-[2rem] relative overflow-hidden">
                <div className="absolute top-0 right-0 p-12 opacity-5">
                  <Flag size={200} className="text-[#BC955C]" />
                </div>
                <div className="relative z-10">
                  <h3 className="text-4xl font-serif italic mb-8 text-[#BC955C] border-b border-[#BC955C]/20 pb-4">Resumen Ejecutivo de Inteligencia Estratégica</h3>
                  <p className="text-2xl text-slate-200 leading-relaxed font-light font-sans">
                    {data?.mexicoImplications?.summary}
                  </p>
                  <div className="mt-12 flex items-center gap-4">
                    <div className="h-px flex-1 bg-gradient-to-r from-[#BC955C]/50 to-transparent" />
                    <span className="text-[10px] font-mono uppercase tracking-[0.5em] text-[#BC955C]">Documento Clasificado - CESNAV</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'actors' && (
            <motion.div
              key="actors"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-8"
            >
              <div className="text-center mb-12">
                <h3 className="text-3xl font-serif italic text-[#BC955C] mb-4">Actores que Inciden en el Conflicto</h3>
                <p className="text-slate-400">Identificación de actores estatales, no estatales y organismos internacionales.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {data?.actors.map((actor, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.05 }}
                    className="p-6 bg-white/5 border border-white/10 rounded-2xl hover:border-[#BC955C]/30 transition-all"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "p-2 rounded-lg",
                          actor.type === 'Estatal' ? "bg-blue-500/10 text-blue-400" :
                          actor.type === 'No Estatal' ? "bg-rose-500/10 text-rose-400" :
                          "bg-emerald-500/10 text-emerald-400"
                        )}>
                          {actor.type === 'Estatal' ? <Globe size={18} /> : <User size={18} />}
                        </div>
                        <h4 className="text-lg font-bold text-white">{actor.name}</h4>
                      </div>
                      <span className={cn(
                        "text-[10px] font-bold px-2 py-0.5 rounded-full border",
                        actor.influence === 'Crítica' ? "bg-rose-600 text-white border-rose-700" :
                        actor.influence === 'Alta' ? "bg-orange-500 text-white border-orange-600" :
                        actor.influence === 'Media' ? "bg-amber-500 text-white border-amber-600" :
                        "bg-slate-500 text-white border-slate-600"
                      )}>
                        {actor.influence}
                      </span>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Rol en el Conflicto</span>
                        <p className="text-sm text-slate-300 leading-relaxed">{actor.role}</p>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Postura Estratégica</span>
                        <p className="text-sm text-slate-400 italic">"{actor.stance}"</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'countries' && (
            <motion.div
              key="countries"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-12"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {data?.countryStances.map((country, idx) => (
                  <CountryCard key={idx} {...country} />
                ))}
              </div>

              {/* Casualty Report Section */}
              <div className="p-8 bg-white/5 border border-white/10 rounded-3xl shadow-sm">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-rose-500/10 text-rose-600 rounded-lg">
                      <Skull size={24} />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-white">Reporte de Bajas Oficiales (Severo)</h3>
                      <div className="flex items-center gap-2">
                        <p className="text-xs text-slate-500 uppercase tracking-widest">Cifras confirmadas y verificadas por inteligencia</p>
                        <span className="text-[10px] px-2 py-0.5 bg-rose-500/10 text-rose-600 rounded-full font-mono">
                          ACTUALIZADO: {data?.casualtyReport.lastUpdate}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Estimado Global</p>
                    <p className="text-3xl font-black text-rose-600 font-mono">{data?.casualtyReport.totalEstimated}</p>
                  </div>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-white/5">
                        <th className="py-4 px-4 text-xs font-bold uppercase tracking-widest text-slate-400">País / Actor</th>
                        <th className="py-4 px-4 text-xs font-bold uppercase tracking-widest text-slate-400">Muertes Reportadas</th>
                        <th className="py-4 px-4 text-xs font-bold uppercase tracking-widest text-slate-400">Severidad</th>
                        <th className="py-4 px-4 text-xs font-bold uppercase tracking-widest text-slate-400">Contexto (Dónde y Por Qué)</th>
                        <th className="py-4 px-4 text-xs font-bold uppercase tracking-widest text-slate-400">Fuente Oficial</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data?.casualtyReport.data.map((report, idx) => (
                        <tr key={idx} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                          <td className="py-4 px-4 font-bold text-white">{report.country}</td>
                          <td className="py-4 px-4 font-mono text-rose-600 font-bold">{report.deaths}</td>
                          <td className="py-4 px-4">
                            <span className={cn(
                              "text-[10px] font-bold px-2 py-0.5 rounded-full border",
                              report.severity === 'Extreme' ? "bg-rose-600 text-white border-rose-700" :
                              report.severity === 'Severe' ? "bg-orange-500 text-white border-orange-600" :
                              "bg-amber-100 text-amber-700 border-amber-200"
                            )}>
                              {report.severity}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-sm text-slate-600 italic">{report.context}</td>
                          <td className="py-4 px-4 text-xs text-slate-400">{report.source}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'history' && (
            <motion.div
              key="history"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-12 max-w-4xl mx-auto"
            >
              <div className="text-center mb-12">
                <h3 className="text-3xl font-serif italic text-[#BC955C] mb-4">Cronología de Guerra Coyuntural</h3>
                <p className="text-slate-400">Seguimiento temporal de eventos críticos y actualizaciones recientes con día y hora.</p>
              </div>

              <div className="relative">
                {/* Vertical Line */}
                <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-[#BC955C]/50 via-[#621132]/30 to-transparent" />
                
                <div className="space-y-16">
                  {data?.historicalContext.map((item, idx) => (
                    <motion.div 
                      key={idx}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      className={cn(
                        "relative flex flex-col md:flex-row gap-8 items-start md:items-center",
                        idx % 2 === 0 ? "md:flex-row-reverse" : ""
                      )}
                    >
                      {/* Timeline Dot */}
                      <div className="absolute left-4 md:left-1/2 -translate-x-1/2 w-4 h-4 bg-[#0a0a0a] border-2 border-[#BC955C] rounded-full z-10 shadow-[0_0_10px_rgba(188,149,92,0.5)]" />
                      
                      {/* Date Label */}
                      <div className={cn(
                        "w-full md:w-1/2 flex",
                        idx % 2 === 0 ? "md:justify-start" : "md:justify-end"
                      )}>
                        <div className="flex items-center gap-2 px-3 py-1 bg-[#621132]/20 border border-[#BC955C]/20 rounded-full text-[#BC955C] text-xs font-mono">
                          <Calendar size={12} />
                          {item.date}
                        </div>
                      </div>

                      {/* Content Card */}
                      <div className="w-full md:w-1/2">
                        <div className="p-6 bg-white/5 border border-white/10 rounded-2xl hover:border-[#BC955C]/30 transition-all">
                          <h4 className="text-xl font-bold mb-3 flex items-center gap-2">
                            <Activity size={18} className="text-[#BC955C]" />
                            {item.event}
                          </h4>
                          <p className="text-sm text-slate-400 leading-relaxed mb-4">
                            {item.impact}
                          </p>
                          
                          {/* Mexico Implication Badge */}
                          <div className="mt-4 p-4 bg-[#621132]/10 border-l-2 border-[#BC955C] rounded-r-lg">
                            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-[#BC955C] mb-1">
                              <Flag size={10} />
                              Impacto en México
                            </div>
                            <p className="text-xs text-slate-300 italic">
                              {item.mexicoImplication}
                            </p>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
          {activeTab === 'news' && (
            <motion.div
              key="news"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-12"
            >
              <div className="text-center mb-8">
                <h3 className="text-3xl font-serif italic text-[#BC955C] mb-4">Alertas de Inteligencia</h3>
                <p className="text-slate-400">Eventos de impacto crítico detectados en las últimas horas.</p>
              </div>

              {/* Web Search Section */}
              <div className="bg-white/5 border border-white/10 rounded-3xl p-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                  <div>
                    <h4 className="text-xl font-bold text-white flex items-center gap-2">
                      <Globe size={20} className="text-[#BC955C]" />
                      Buscador de Noticias Web
                    </h4>
                    <p className="text-sm text-slate-500">Busca e integra noticias externas al análisis estratégico.</p>
                  </div>
                  <div className="flex gap-2">
                    <input 
                      type="text"
                      placeholder="Buscar en la web..."
                      value={newsSearchTerm}
                      onChange={(e) => setNewsSearchTerm(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleWebSearch()}
                      className="flex-1 md:w-64 px-4 py-2 bg-black/50 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-[#BC955C]/50 transition-all"
                    />
                    <button 
                      onClick={() => handleWebSearch()}
                      disabled={isSearchingWeb}
                      className="px-6 py-2 bg-[#BC955C] text-[#621132] rounded-xl font-bold text-sm hover:bg-[#BC955C]/90 transition-all disabled:opacity-50 flex items-center gap-2"
                    >
                      {isSearchingWeb ? <RefreshCw size={14} className="animate-spin" /> : <Zap size={14} />}
                      Buscar
                    </button>
                  </div>
                </div>

                <AnimatePresence>
                  {showWebResults && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-4 overflow-hidden"
                    >
                      {webSearchResults.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {webSearchResults.map((news, idx) => (
                            <div key={idx} className="p-4 bg-white/5 border border-white/10 rounded-xl flex flex-col gap-3">
                              <div className="flex items-start justify-between gap-4">
                                <h5 className="font-bold text-white text-sm">{news.title}</h5>
                                <button 
                                  onClick={() => addNewsToAnalysis(news)}
                                  className="p-2 bg-[#285C4D]/20 text-[#285C4D] hover:bg-[#285C4D] hover:text-white rounded-lg transition-all"
                                  title="Integrar al análisis"
                                >
                                  <ArrowRight size={14} />
                                </button>
                              </div>
                              <p className="text-xs text-slate-400 line-clamp-2">{news.summary}</p>
                              <div className="flex items-center justify-between mt-auto pt-2 border-t border-white/5">
                                <span className="text-[10px] text-slate-500 uppercase font-mono">{news.source}</span>
                                <span className={cn(
                                  "text-[8px] font-bold px-1.5 py-0.5 rounded uppercase",
                                  news.urgency === 'Critical' ? "bg-rose-500/20 text-rose-500" : "bg-amber-500/20 text-amber-500"
                                )}>
                                  {news.urgency}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : !isSearchingWeb ? (
                        <p className="text-center py-8 text-slate-500 text-sm italic">No se encontraron resultados para la búsqueda.</p>
                      ) : null}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Breaking News Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {data?.breakingNews
                  .map((news, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1, duration: 0.4, ease: "easeOut" }}
                    className={cn(
                      "p-6 rounded-2xl border flex flex-col gap-4 relative overflow-hidden",
                      news.urgency === 'Critical' 
                        ? "bg-rose-500/10 border-rose-500/30" 
                        : "bg-amber-500/10 border-amber-500/30"
                    )}
                  >
                    {/* Urgency Badge */}
                    <div className={cn(
                      "absolute top-0 right-0 px-3 py-1 text-[10px] font-bold uppercase tracking-widest rounded-bl-xl",
                      news.urgency === 'Critical' ? "bg-rose-500 text-white" : "bg-amber-500 text-black"
                    )}>
                      {news.urgency === 'Critical' ? 'CRÍTICO' : 'ALTA PRIORIDAD'}
                    </div>

                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "p-2 rounded-lg",
                        news.urgency === 'Critical' ? "bg-rose-500/20 text-rose-500" : "bg-amber-500/20 text-amber-500"
                      )}>
                        <AlertTriangle size={20} />
                      </div>
                      <h4 className="text-xl font-bold leading-tight pr-12">{news.title}</h4>
                    </div>

                    <p className="text-slate-300 leading-relaxed">
                      {news.summary}
                    </p>

                    <div className="mt-auto pt-4 flex items-center justify-between border-t border-white/5">
                      <div className="flex items-center gap-2 text-[10px] font-mono text-slate-500">
                        <Globe size={12} />
                        FUENTE: {news.source}
                      </div>
                      <div className="flex items-center gap-1 text-[10px] font-mono text-[#BC955C]">
                        <Zap size={10} />
                        VERIFICADO POR CESNAV
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Daily History Section */}
              <div className="mt-12">
                <div className="flex items-center gap-3 mb-8">
                  <div className="p-2 bg-[#BC955C]/10 text-[#BC955C] rounded-lg">
                    <History size={24} />
                  </div>
                  <div>
                    <h4 className="text-2xl font-bold text-white">Historial de Noticias Relevantes del Día</h4>
                    <p className="text-sm text-slate-500">Resumen de los eventos más significativos de las últimas 24 horas.</p>
                  </div>
                </div>

                <div className="space-y-4">
                  {dailyHistory.map((news, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="p-6 bg-white/5 border border-white/10 rounded-2xl flex flex-col md:flex-row md:items-center gap-6 group hover:border-[#BC955C]/20 transition-all"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-[10px] font-mono text-[#BC955C] uppercase tracking-widest">{news.source}</span>
                          <span className="w-1 h-1 rounded-full bg-slate-700" />
                          <span className={cn(
                            "text-[10px] font-bold uppercase",
                            news.impactLevel === 'Extreme' ? "text-rose-500" : "text-amber-500"
                          )}>
                            Impacto {news.impactLevel === 'Extreme' ? 'Extremo' : 'Alto'}
                          </span>
                        </div>
                        <h5 className="text-lg font-bold text-white mb-2 group-hover:text-[#BC955C] transition-colors">{news.title}</h5>
                        <p className="text-sm text-slate-400 leading-relaxed">{news.summary}</p>
                      </div>
                      <div className="flex md:flex-col items-center gap-2 md:border-l md:border-white/5 md:pl-6">
                        <div className={cn(
                          "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest",
                          news.urgency === 'Critical' ? "bg-rose-500 text-white" : "bg-amber-500 text-black"
                        )}>
                          {news.urgency}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
          {activeTab === 'expert' && (
            <motion.div
              key="expert"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="max-w-4xl mx-auto"
            >
              <div className="text-center mb-12">
                <h3 className="text-3xl font-serif italic text-[#BC955C] mb-4">Análisis Prospectivo</h3>
                <p className="text-slate-400">Opinión experta sobre el desarrollo futuro del conflicto.</p>
              </div>

              <div className="p-10 bg-white/5 border border-white/10 rounded-3xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-6 opacity-10">
                  <UserCheck size={120} className="text-[#BC955C]" />
                </div>
                
                <div className="relative z-10">
                  <div className="flex items-center gap-4 mb-8">
                    <div className="w-16 h-16 bg-[#621132] rounded-full flex items-center justify-center border-2 border-[#BC955C]/30">
                      <UserCheck size={32} className="text-[#BC955C]" />
                    </div>
                    <div>
                      <h4 className="text-2xl font-bold text-white">{data?.expertAnalysis?.expertName}</h4>
                      <p className="text-[#BC955C] font-mono text-xs uppercase tracking-widest">{data?.expertAnalysis?.title}</p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <p className="text-xl text-slate-300 leading-relaxed italic font-serif">
                      "{data?.expertAnalysis?.opinion}"
                    </p>
                    
                    <div className="pt-8 border-t border-white/5 flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <Globe size={14} />
                        Fuente: {data?.expertAnalysis?.source}
                      </div>
                      <div className="px-4 py-2 bg-[#BC955C]/10 border border-[#BC955C]/20 rounded-lg text-[#BC955C] text-[10px] font-bold uppercase tracking-widest">
                        Análisis Verificado por CESNAV
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
          {activeTab === 'power' && (
            <motion.div
              key="power"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-8"
            >
              <div className="text-center mb-12">
                <h3 className="text-3xl font-serif italic text-[#BC955C] mb-4">Campos del Poder Nacional</h3>
                <p className="text-slate-400">Evaluación estratégica de la capacidad de respuesta de México.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {data?.powerFields && (
                  <>
                    <PowerCard 
                      title="Político" 
                      data={data.powerFields.political} 
                      icon={<ShieldAlert className="text-blue-400" />}
                    />
                    <PowerCard 
                      title="Económico" 
                      data={data.powerFields.economic} 
                      icon={<TrendingUp className="text-emerald-400" />}
                    />
                    <PowerCard 
                      title="Social" 
                      data={data.powerFields.social} 
                      icon={<Globe className="text-amber-400" />}
                    />
                    <PowerCard 
                      title="Militar" 
                      data={data.powerFields.military} 
                      icon={<Activity className="text-rose-400" />}
                    />
                    <PowerCard 
                      title="Diplomático" 
                      data={data.powerFields.diplomatic} 
                      icon={<UserCheck className="text-indigo-400" />}
                    />
                    <PowerCard 
                      title="Tecnológico" 
                      data={data.powerFields.technological} 
                      icon={<Zap className="text-cyan-400" />}
                    />
                    <PowerCard 
                      title="Ambiental" 
                      data={data.powerFields.environmental} 
                      icon={<MapPin className="text-green-400" />}
                    />
                    <PowerCard 
                      title="Mediático" 
                      data={data.powerFields.media} 
                      icon={<Video className="text-purple-400" />}
                    />
                  </>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'military' && data && (
            <motion.div 
              key="military"
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }} 
              className="max-w-5xl mx-auto space-y-8"
            >
              <div className="bg-white/5 border border-white/10 rounded-3xl p-8 md:p-12 shadow-sm relative overflow-hidden">
                <div className="relative z-10">
                  <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 pb-6 border-b border-white/5 gap-4">
                    <div>
                      <h2 className="text-3xl font-bold text-[#621132] mb-2">Análisis Coyuntural Integral</h2>
                      <p className="text-slate-500 text-sm flex items-center gap-2">
                        <Clock size={14} />
                        Informe de Inteligencia Multidimensional generado el {new Date().toLocaleDateString('es-MX')}
                      </p>
                    </div>
                    <button 
                      onClick={generatePDF}
                      className="flex items-center gap-2 px-6 py-3 bg-[#621132] text-white rounded-xl font-bold hover:bg-[#621132]/90 transition-all shadow-md"
                    >
                      <Download size={18} />
                      Exportar Reporte Técnico
                    </button>
                  </div>

                  {/* Trend Chart Section */}
                  <div className="mb-12 p-6 bg-white/5 border border-white/10 rounded-2xl">
                    <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
                      <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                        <LineChartIcon size={16} />
                        Tendencias de Mercado y Riesgo
                      </h3>
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-2 bg-black/30 border border-white/10 rounded-lg px-2 py-1">
                          <span className="text-[10px] text-slate-500 uppercase font-bold">Desde:</span>
                          <input 
                            type="text" 
                            placeholder="DD/MM"
                            value={trendDateRange.start}
                            onChange={(e) => setTrendDateRange(prev => ({ ...prev, start: e.target.value }))}
                            className="bg-transparent border-none text-[10px] text-[#BC955C] focus:outline-none w-12 text-center"
                          />
                        </div>
                        <div className="flex items-center gap-2 bg-black/30 border border-white/10 rounded-lg px-2 py-1">
                          <span className="text-[10px] text-slate-500 uppercase font-bold">Hasta:</span>
                          <input 
                            type="text" 
                            placeholder="DD/MM"
                            value={trendDateRange.end}
                            onChange={(e) => setTrendDateRange(prev => ({ ...prev, end: e.target.value }))}
                            className="bg-transparent border-none text-[10px] text-[#BC955C] focus:outline-none w-12 text-center"
                          />
                        </div>
                        {(trendDateRange.start || trendDateRange.end) && (
                          <button 
                            onClick={() => setTrendDateRange({ start: '', end: '' })}
                            className="p-1 hover:bg-white/10 rounded text-slate-500"
                          >
                            <CloseIcon size={12} />
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="h-[300px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={data.coyunturalAnalysis.trendData.filter(d => {
                          if (!trendDateRange.start && !trendDateRange.end) return true;
                          // Simple string comparison for DD/MM format
                          const isAfterStart = !trendDateRange.start || d.date >= trendDateRange.start;
                          const isBeforeEnd = !trendDateRange.end || d.date <= trendDateRange.end;
                          return isAfterStart && isBeforeEnd;
                        })}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                          <XAxis dataKey="date" stroke="#64748b" fontSize={12} />
                          <YAxis yAxisId="left" stroke="#621132" fontSize={12} />
                          <YAxis yAxisId="right" orientation="right" stroke="#BC955C" fontSize={12} />
                        <Tooltip 
                            contentStyle={{ backgroundColor: '#141414', borderRadius: '12px', border: '1px solid #262626', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.5)' }}
                            itemStyle={{ color: '#f5f5f5' }}
                          />
                          <Line yAxisId="left" type="monotone" dataKey="oilPrice" stroke="#621132" strokeWidth={3} name="Petróleo (WTI)" dot={{ r: 4 }} />
                          <Line yAxisId="right" type="monotone" dataKey="exchangeRate" stroke="#BC955C" strokeWidth={3} name="USD/MXN" dot={{ r: 4 }} />
                          <Line yAxisId="left" type="monotone" dataKey="riskIndex" stroke="#285C4D" strokeWidth={2} name="Índice Riesgo" strokeDasharray="5 5" />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="mt-4 flex justify-center gap-8">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-[#621132]" />
                        <span className="text-[10px] font-bold text-slate-600 uppercase">Petróleo (USD)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-[#BC955C]" />
                        <span className="text-[10px] font-bold text-slate-600 uppercase">Tipo de Cambio</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-[#285C4D]" />
                        <span className="text-[10px] font-bold text-slate-600 uppercase">Riesgo Geopolítico</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
                    <div className="space-y-6">
                      <div className="p-6 bg-white/5 border border-white/10 rounded-2xl">
                        <h4 className="text-xs font-bold text-[#BC955C] uppercase tracking-widest mb-3">Impacto Político</h4>
                        <p className="text-sm text-slate-400 leading-relaxed">{data.coyunturalAnalysis.politicalImpact}</p>
                      </div>
                      <div className="p-6 bg-white/5 border border-white/10 rounded-2xl">
                        <h4 className="text-xs font-bold text-[#BC955C] uppercase tracking-widest mb-3">Impacto Económico</h4>
                        <p className="text-sm text-slate-400 leading-relaxed">{data.coyunturalAnalysis.economicImpact}</p>
                      </div>
                    </div>
                    <div className="space-y-6">
                      <div className="p-6 bg-white/5 border border-white/10 rounded-2xl">
                        <h4 className="text-xs font-bold text-[#BC955C] uppercase tracking-widest mb-3">Impacto Social y Humanitario</h4>
                        <p className="text-sm text-slate-400 leading-relaxed">{data.coyunturalAnalysis.socialImpact}</p>
                        <p className="text-sm text-rose-500 font-bold mt-2 border-t border-white/5 pt-2">{data.coyunturalAnalysis.humanitarianImpact}</p>
                      </div>
                      <div className="p-6 bg-white/5 border border-white/10 rounded-2xl">
                        <h4 className="text-xs font-bold text-[#BC955C] uppercase tracking-widest mb-3">Impacto Militar y Naval</h4>
                        <p className="text-sm text-slate-400 leading-relaxed">{data.coyunturalAnalysis.militaryNavalImpact}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white/5 p-8 rounded-3xl border border-white/10 mb-8">
                    <h3 className="text-xl font-bold text-white mb-6">Narrativa General de Inteligencia</h3>
                    <p className="text-lg text-slate-700 leading-relaxed font-serif italic">
                      "{data.coyunturalAnalysis.generalNarrative}"
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="bg-white/5 p-6 rounded-2xl border border-white/10">
                      <h3 className="text-[#621132] font-bold mb-4 flex items-center gap-2 uppercase tracking-widest text-xs">
                        <Activity size={18} />
                        Factores Estratégicos Clave
                      </h3>
                      <ul className="space-y-4">
                        {data.coyunturalAnalysis.strategicFactors.map((point, i) => (
                          <li key={i} className="flex items-start gap-3 text-sm text-slate-600">
                            <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#621132] shrink-0" />
                            {point}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="bg-[#621132] p-8 rounded-2xl text-white shadow-xl">
                      <h3 className="text-[#BC955C] font-bold mb-4 flex items-center gap-2 uppercase tracking-widest text-xs">
                        <Shield size={18} />
                        Conclusión Operacional
                      </h3>
                      <p className="text-lg font-medium leading-relaxed">
                        {data.coyunturalAnalysis.operationalConclusion}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'geostrategy' && data && (
            <motion.div
              key="geostrategy"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-8"
            >
              <div className="text-center mb-12">
                <h3 className="text-3xl font-serif italic text-[#BC955C] mb-4">Análisis Geoestratégico y Talaestratégico</h3>
                <p className="text-slate-400">Evaluación de repercusiones globales, regionales y locales.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
                <div className="p-8 bg-white/5 border border-white/10 rounded-3xl hover:border-[#BC955C]/30 transition-all">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 bg-blue-500/20 text-blue-400 rounded-xl">
                      <Globe size={24} />
                    </div>
                    <h4 className="text-xl font-bold uppercase tracking-widest">Global</h4>
                  </div>
                  <p className="text-slate-300 leading-relaxed text-sm">
                    {data.geoStrategicAnalysis.global}
                  </p>
                </div>

                <div className="p-8 bg-white/5 border border-white/10 rounded-3xl hover:border-[#BC955C]/30 transition-all">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 bg-amber-500/20 text-amber-400 rounded-xl">
                      <TrendingUp size={24} />
                    </div>
                    <h4 className="text-xl font-bold uppercase tracking-widest">Regional</h4>
                  </div>
                  <p className="text-slate-300 leading-relaxed text-sm">
                    {data.geoStrategicAnalysis.regional}
                  </p>
                </div>

                <div className="p-8 bg-[#621132]/10 border border-[#BC955C]/30 rounded-3xl hover:border-[#BC955C]/50 transition-all">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 bg-[#BC955C]/20 text-[#BC955C] rounded-xl">
                      <Flag size={24} />
                    </div>
                    <h4 className="text-xl font-bold uppercase tracking-widest">Local (México)</h4>
                  </div>
                  <p className="text-slate-200 leading-relaxed text-sm font-medium">
                    {data.geoStrategicAnalysis.local}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="p-8 bg-white/5 border border-white/10 rounded-3xl">
                  <h4 className="text-lg font-bold text-[#BC955C] mb-4 flex items-center gap-2">
                    <Shield size={20} />
                    Análisis Talaestratégico
                  </h4>
                  <div className="space-y-4">
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Puntos de Estrangulamiento</span>
                      <p className="text-sm text-slate-300">{data.geoStrategicAnalysis.talaStrategic.chokepoints}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Proyección Naval</span>
                      <p className="text-sm text-slate-300">{data.geoStrategicAnalysis.talaStrategic.navalProjection}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Impacto Comercio Marítimo</span>
                      <p className="text-sm text-slate-300">{data.geoStrategicAnalysis.talaStrategic.maritimeTradeImpact}</p>
                    </div>
                  </div>
                </div>

                <div className="p-8 bg-white/5 border border-white/10 rounded-3xl">
                  <h4 className="text-lg font-bold text-[#BC955C] mb-4 flex items-center gap-2">
                    <RefreshCw size={20} />
                    Cambios Geopolíticos y Recursos
                  </h4>
                  <div className="space-y-4">
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Desplazamientos Geopolíticos</span>
                      <p className="text-sm text-slate-300">{data.geoStrategicAnalysis.geopoliticalShifts}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Seguridad de Recursos</span>
                      <p className="text-sm text-slate-300">{data.geoStrategicAnalysis.resourceSecurity}</p>
                    </div>
                    <div className="p-4 bg-[#BC955C]/5 border border-[#BC955C]/20 rounded-xl">
                      <span className="text-[10px] font-bold text-[#BC955C] uppercase tracking-widest block mb-1">Posición Estratégica de México</span>
                      <p className="text-sm text-slate-200 italic">{data.geoStrategicAnalysis.mexicoStrategicPosition}</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'geoint' && data && (
            <motion.div
              key="geoint"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-8"
            >
              <div className="text-center mb-12">
                <h3 className="text-3xl font-serif italic text-[#BC955C] mb-4">Inteligencia Geospatial (GEOINT)</h3>
                <p className="text-slate-400">Localización y análisis técnico de puntos de interés estratégico mediante cartografía satelital.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {data.geospatialIntelligence.map((item, idx) => (
                  <div key={idx} className="bg-white/5 border border-white/10 rounded-3xl overflow-hidden group hover:border-[#BC955C]/30 transition-all">
                    <div className="aspect-video relative overflow-hidden bg-slate-900">
                      <iframe
                        width="100%"
                        height="100%"
                        frameBorder="0"
                        scrolling="no"
                        marginHeight={0}
                        marginWidth={0}
                        src={`https://maps.google.com/maps?q=${item.latitude},${item.longitude}&t=k&z=15&ie=UTF8&iwloc=&output=embed`}
                        className="opacity-80 group-hover:opacity-100 transition-opacity duration-500 grayscale-[20%] group-hover:grayscale-0"
                      ></iframe>
                      
                      <div className="absolute bottom-4 left-4 z-20 pointer-events-none">
                        <div className="flex items-center gap-2 px-3 py-1 bg-black/70 backdrop-blur-md rounded-full border border-white/10 text-[10px] font-mono text-emerald-400">
                          <MapPin size={10} />
                          {item.coordinates}
                        </div>
                      </div>
                    </div>
                    
                    <div className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-xl font-bold text-white">{item.location}</h4>
                        <div className="flex gap-2">
                          <a 
                            href={`https://www.google.com/maps/search/?api=1&query=${item.latitude},${item.longitude}`} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            title="Abrir en Google Maps"
                            className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-[#BC955C] transition-colors"
                          >
                            <MapPin size={14} />
                          </a>
                          {item.additionalResources?.map((res, ridx) => (
                            <a 
                              key={ridx}
                              href={res.url} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              title={res.title}
                              className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-[#BC955C] transition-colors"
                            >
                              <Link size={14} />
                            </a>
                          ))}
                        </div>
                      </div>
                      
                      <p className="text-sm text-slate-400 mb-6 leading-relaxed">
                        {item.description}
                      </p>
                      
                      <div className="p-4 bg-black/30 rounded-xl border border-white/5">
                        <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-[#BC955C] mb-2">
                          <Activity size={12} />
                          Análisis Técnico de Situación
                        </div>
                        <p className="text-xs text-slate-300 italic leading-relaxed">
                          {item.satelliteAnalysis}
                        </p>
                      </div>

                      {item.additionalResources && item.additionalResources.length > 0 && (
                        <div className="mt-6 pt-6 border-t border-white/5">
                          <h5 className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-3">Recursos de Verificación</h5>
                          <div className="flex flex-wrap gap-2">
                            {item.additionalResources.map((res, ridx) => (
                              <a 
                                key={ridx}
                                href={res.url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-[10px] text-slate-300 transition-all"
                              >
                                <ExternalLink size={10} />
                                {res.title}
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="mt-20 border-t border-white/5 py-12 bg-[#621132]/5">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3 opacity-70">
            <div className="w-8 h-8 bg-[#621132] rounded flex items-center justify-center border border-[#BC955C]/30">
              <span className="text-[8px] font-bold text-[#BC955C] leading-none text-center">CES<br/>NAV</span>
            </div>
            <span className="text-sm font-mono tracking-tighter text-[#BC955C]">CENTRO DE ESTUDIOS SUPERIORES NAVALES © 2026</span>
          </div>
          <div className="flex gap-8 text-xs font-mono uppercase tracking-widest text-slate-500">
            <a href="#" className="hover:text-[#BC955C] transition-colors">Seguridad Nacional</a>
            <a href="#" className="hover:text-[#BC955C] transition-colors">SEMAR</a>
            <a href="#" className="hover:text-[#BC955C] transition-colors">CESNAV</a>
          </div>
        </div>
      </footer>

      {/* Video Modal */}
      <AnimatePresence>
        {selectedVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-12 bg-black/90 backdrop-blur-sm"
            onClick={() => setSelectedVideo(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-5xl aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl border border-white/10"
              onClick={(e) => e.stopPropagation()}
            >
              <button 
                onClick={() => setSelectedVideo(null)}
                className="absolute top-4 right-4 z-10 p-2 bg-black/50 hover:bg-black/80 text-white rounded-full transition-colors"
              >
                <CloseIcon size={24} />
              </button>
              <iframe 
                src={selectedVideo}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Skywork Prompt Modal */}
      <AnimatePresence>
        {showSkyworkPrompt && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md"
            onClick={() => setShowSkyworkPrompt(false)}
          >
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              className="bg-[#141414] border border-[#BC955C]/30 rounded-3xl p-8 max-w-2xl w-full shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-[#BC955C] flex items-center gap-2">
                  <Zap size={24} />
                  Prompt para Skywork AI
                </h3>
                <button onClick={() => setShowSkyworkPrompt(false)} className="text-slate-500 hover:text-white">
                  <CloseIcon size={24} />
                </button>
              </div>
              <p className="text-sm text-slate-400 mb-4">Copia este prompt y pégalo en Skywork AI para generar una presentación profesional:</p>
              <div className="bg-black/50 p-6 rounded-xl border border-white/5 font-mono text-xs text-emerald-400 leading-relaxed max-h-[400px] overflow-y-auto">
                {skyworkPrompt}
              </div>
              <button 
                onClick={() => {
                  navigator.clipboard.writeText(skyworkPrompt);
                  alert('Prompt copiado al portapapeles');
                }}
                className="mt-6 w-full py-3 bg-[#BC955C] text-[#621132] font-bold rounded-xl hover:bg-[#BC955C]/90 transition-all flex items-center justify-center gap-2"
              >
                <Download size={18} />
                Copiar al Portapapeles
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Risk Change Notification */}
      <AnimatePresence>
        {riskChangeNotification && (
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="fixed top-20 right-8 z-[110] w-full max-w-sm px-4"
          >
            <div className="p-4 rounded-2xl border shadow-2xl flex items-start gap-4 bg-[#141414] border-white/10 text-white shadow-xl">
              <div className="p-2 rounded-lg bg-[#621132] text-white">
                <ShieldAlert size={20} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                    Cambio de Riesgo Detectado
                  </span>
                  <button onClick={() => setRiskChangeNotification(null)} className="text-slate-400 hover:text-slate-600">
                    <CloseIcon size={14} />
                  </button>
                </div>
                <h4 className="text-sm font-bold leading-tight">
                  {riskChangeNotification.country}
                </h4>
                <p className="text-xs text-slate-600 mt-1">
                  El nivel de riesgo cambió de <span className="font-bold">{riskChangeNotification.oldRisk}</span> a <span className="font-bold text-[#621132]">{riskChangeNotification.newRisk}</span>.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Breaking News Toast Notification */}
      <AnimatePresence>
        {newNewsNotification && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 20, x: '-50%' }}
            className="fixed bottom-8 left-1/2 z-[110] w-full max-w-md px-4"
          >
            <div className={cn(
              "p-4 rounded-2xl border shadow-2xl flex items-start gap-4 backdrop-blur-xl",
              newNewsNotification.urgency === 'Critical' 
                ? "bg-rose-600 text-white border-rose-700" 
                : "bg-amber-500 text-black border-amber-600"
            )}>
              <div className={cn(
                "p-2 rounded-lg shrink-0",
                newNewsNotification.urgency === 'Critical' ? "bg-white text-rose-600" : "bg-black text-amber-500"
              )}>
                <AlertTriangle size={20} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-black uppercase tracking-widest opacity-70">
                    Nueva Alerta Detectada
                  </span>
                  <button 
                    onClick={() => setNewNewsNotification(null)}
                    className="opacity-50 hover:opacity-100"
                  >
                    <CloseIcon size={14} />
                  </button>
                </div>
                <h4 className="text-sm font-bold leading-tight truncate">
                  {newNewsNotification.title}
                </h4>
                <button 
                  onClick={() => {
                    setActiveTab('news');
                    setNewNewsNotification(null);
                  }}
                  className="mt-2 text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 hover:underline"
                >
                  Ver detalles <ArrowRight size={10} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function TabButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap",
        active ? "bg-[#621132] text-white shadow-sm border border-[#BC955C]/30" : "text-slate-400 hover:text-white hover:bg-white/5"
      )}
    >
      {icon}
      {label}
    </button>
  );
}

function ImpactCard({ title, content, icon, color }: { title: string, content: string, icon: React.ReactNode, color: string }) {
  return (
    <div className="p-6 bg-white/5 border border-white/10 rounded-2xl hover:border-[#BC955C]/30 transition-all group shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="p-2 bg-white/10 rounded-lg">
          {icon}
        </div>
        <ChevronRight size={16} className="text-slate-300 group-hover:text-slate-500 transition-colors" />
      </div>
      <h3 className="text-lg font-bold mb-3 text-white">{title}</h3>
      <p className="text-sm text-slate-600 leading-relaxed">
        {content}
      </p>
    </div>
  );
}

function PowerCard({ title, data, icon }: { title: string, data: { analysis: string, impactLevel: string }, icon: React.ReactNode }) {
  return (
    <div className="p-8 bg-white/5 border border-white/10 rounded-3xl hover:border-[#BC955C]/30 transition-all shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-white/10 rounded-xl">
            {icon}
          </div>
          <h4 className="text-xl font-bold uppercase tracking-widest text-white">{title}</h4>
        </div>
        <span className={cn(
          "text-[10px] font-bold px-2 py-0.5 rounded-full border",
          data.impactLevel === 'Critical' ? "bg-rose-600 text-white border-rose-700" :
          data.impactLevel === 'High' ? "bg-orange-500 text-white border-orange-600" :
          data.impactLevel === 'Medium' ? "bg-amber-500 text-white border-amber-600" :
          "bg-slate-500 text-white border-slate-600"
        )}>
          {data.impactLevel}
        </span>
      </div>
      <p className="text-slate-400 leading-relaxed text-sm">
        {data.analysis}
      </p>
    </div>
  );
}

function CountryCard({ country, stance, keyActions, riskLevel }: { country: string, stance: string, keyActions: string[], riskLevel: string }) {
  const isMexico = country.toLowerCase().includes('méxico') || country.toLowerCase().includes('mexico');
  
  const getFlagCode = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes('irán') || n.includes('iran')) return 'ir';
    if (n.includes('israel')) return 'il';
    if (n.includes('ee.uu') || n.includes('estados unidos') || n.includes('usa')) return 'us';
    if (n.includes('méxico') || n.includes('mexico')) return 'mx';
    if (n.includes('rusia') || n.includes('russia')) return 'ru';
    if (n.includes('china')) return 'cn';
    if (n.includes('reino unido') || n.includes('inglaterra') || n.includes('uk')) return 'gb';
    if (n.includes('francia') || n.includes('france')) return 'fr';
    if (n.includes('alemania') || n.includes('germany')) return 'de';
    if (n.includes('corea del norte') || n.includes('north korea')) return 'kp';
    if (n.includes('irak') || n.includes('iraq')) return 'iq';
    if (n.includes('arabia saudita') || n.includes('saudi arabia')) return 'sa';
    if (n.includes('emiratos') || n.includes('uae')) return 'ae';
    if (n.includes('pakistán') || n.includes('pakistan')) return 'pk';
    if (n.includes('turquía') || n.includes('turkey')) return 'tr';
    if (n.includes('yemen')) return 'ye';
    if (n.includes('unión europea') || n.includes('european union')) return 'eu';
    return null;
  };

  const flagCode = getFlagCode(country);
  
  const riskColors = {
    Low: "text-emerald-600 bg-emerald-50 border-emerald-100",
    Medium: "text-amber-600 bg-amber-50 border-amber-100",
    High: "text-orange-600 bg-orange-50 border-orange-100",
    Critical: "text-rose-600 bg-rose-50 border-rose-100",
  };

  return (
    <div className={cn(
      "p-6 border rounded-2xl flex flex-col h-full transition-all",
      isMexico 
        ? "bg-[#285C4D]/20 border-[#285C4D] shadow-[0_0_20px_rgba(40,92,77,0.2)]" 
        : "bg-white/5 border-white/10 hover:border-[#BC955C]/30"
    )}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          {flagCode && (
            <img 
              src={`https://flagcdn.com/w40/${flagCode}.png`} 
              alt={`Bandera de ${country}`}
              className="w-6 h-4 object-cover rounded-sm shadow-sm"
              referrerPolicy="no-referrer"
            />
          )}
          <h3 className={cn("text-xl font-bold", isMexico && "text-emerald-400")}>
            {country}
            {isMexico && <span className="ml-2 text-[10px] bg-emerald-500 text-white px-2 py-0.5 rounded-full">NACIONAL</span>}
          </h3>
        </div>
        <span className={cn(
          "px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border",
          riskColors[riskLevel as keyof typeof riskColors] || riskColors.Medium
        )}>
          Riesgo: {riskLevel}
        </span>
      </div>
      <p className="text-sm text-slate-300 mb-6 italic">"{stance}"</p>
      <div className="mt-auto">
        <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-3">Acciones Clave</p>
        <ul className="space-y-2">
          {keyActions.map((action, i) => (
            <li key={i} className="flex items-start gap-2 text-xs text-slate-400">
              <div className={cn(
                "mt-1.5 w-1 h-1 rounded-full shrink-0",
                isMexico ? "bg-emerald-400" : "bg-[#BC955C]"
              )} />
              {action}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
