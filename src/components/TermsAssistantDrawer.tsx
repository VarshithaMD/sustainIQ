import React, { useState, useRef, useEffect } from 'react';
import { 
  X, 
  Send, 
  Sparkles, 
  BookOpen, 
  HelpCircle, 
  Search, 
  Bot, 
  User, 
  RotateCcw, 
  CheckCircle2, 
  Info, 
  ChevronRight,
  Lightbulb,
  ExternalLink
} from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  tags?: string[];
  suggestedQuestions?: string[];
}

interface TermDefinition {
  term: string;
  category: 'Math & Formulas' | 'Air & Health' | 'Water & Lakes' | 'Waste & Civic' | 'Civic Bodies';
  shortDef: string;
  detailedExplanation: string;
  formulaOrStandard?: string;
  realWorldContext: string;
  keywords: string[];
}

export const KNOWLEDGE_BASE: TermDefinition[] = [
  {
    term: 'Sustainability Index (SI)',
    category: 'Math & Formulas',
    shortDef: 'A composite 0-100 metric assessing urban resilience across air, water, ecology, and waste.',
    detailedExplanation: 'The Sustainability Index (SI) is calculated dynamically for each Bengaluru ward and the city as a whole. It weights four environmental pillars (Air Quality 30%, Water Quality 25%, Tree Cover 25%, and Waste Management 20%) and subtracts a volatility penalty proportional to inter-pillar dispersion.',
    formulaOrStandard: 'SI = (AQ × 0.30 + WQ × 0.25 + TE × 0.25 + WM × 0.20) - (λ × σ)',
    realWorldContext: 'In Bengaluru, wards like Jayanagar score high (~85+) due to mature trees and clean storm drains, while peri-urban wards like Bellandur lag due to lake pollution and transit congestion.',
    keywords: ['sustainability index', 'si', 'formula', 'composite', 'score', 'calculation', 'how is si calculated']
  },
  {
    term: 'Inter-Pillar Dispersion (σ) & Penalty (λ)',
    category: 'Math & Formulas',
    shortDef: 'Mathematical penalty (λ = 0.20) that reduces a ward\'s score if environmental pillars are severely unbalanced.',
    detailedExplanation: 'Dispersion (σ) is the standard deviation across a ward\'s four scores [AQ, WQ, TE, WM]. If a ward has great air (AQ 85) but toxic lakes (WQ 30) and garbage dumps (WM 35), σ will be high (~25+). The regularization parameter λ (0.20) penalizes this volatility by subtracting (0.20 × σ) from the composite score.',
    formulaOrStandard: 'Penalty = -(0.20 × σ), where σ = sqrt( sum((x_i - mean)^2) / 4 )',
    realWorldContext: 'This mathematical mechanism prevents "greenwashing" by ensuring that municipal administrators cannot achieve a high score by optimizing one easy domain while ignoring collapsing civic sanitation or dying lakes.',
    keywords: ['dispersion', 'sigma', 'lambda', 'penalty', 'standard deviation', 'volatility', 'inter-pillar']
  },
  {
    term: 'PM2.5 (Fine Particulate Matter)',
    category: 'Air & Health',
    shortDef: 'Microscopic airborne particles smaller than 2.5 micrometers that penetrate deep into alveolar lung tissue.',
    detailedExplanation: 'PM2.5 comes primarily from vehicular diesel combustion, industrial boilers, garbage burning, and biomass. Because particles are 30 times finer than a human hair, they pass through nasal filters straight into the bloodstream, aggravating asthma, cardiac stress, and respiratory inflammation.',
    formulaOrStandard: 'CPCB 24-hr Standard: 60 µg/m³ | WHO Guideline: 15 µg/m³',
    realWorldContext: 'In Bengaluru, high-traffic corridors such as Outer Ring Road (ORR), Silk Board, and Whitefield frequently record 75–110 µg/m³ during dry winter mornings.',
    keywords: ['pm2.5', 'pm 2.5', 'particulate', 'air quality', 'smog', 'particles', 'smoke', 'inhalable']
  },
  {
    term: 'PM10 (Coarse Inhalable Dust)',
    category: 'Air & Health',
    shortDef: 'Airborne dust particles smaller than 10 micrometers, typically kicked up by construction and unpaved roads.',
    detailedExplanation: 'PM10 consists of resuspended road dust, cement particulates from metro construction, and soil erosion. It causes upper respiratory irritation, allergic rhinitis, and persistent coughing.',
    formulaOrStandard: 'CPCB 24-hr Standard: 100 µg/m³ | WHO Guideline: 45 µg/m³',
    realWorldContext: 'Major civil infrastructure work along the BMRCL Blue Line (ORR-Airport) causes periodic PM10 spikes exceeding 160 µg/m³ in Hebbal and Mahadevapura.',
    keywords: ['pm10', 'pm 10', 'dust', 'coarse', 'construction', 'road dust', 'gravel']
  },
  {
    term: 'Air Quality Index (AQI)',
    category: 'Air & Health',
    shortDef: 'A public-facing standardized color-coded index representing how clean or polluted the ambient air is.',
    detailedExplanation: 'National AQI translates complex chemical measurements of 8 criteria pollutants (PM2.5, PM10, NO2, SO2, CO, O3, NH3, and Pb) into a single integer scale: 0-50 (Good), 51-100 (Satisfactory), 101-200 (Moderate), 201-300 (Poor), 301-400 (Very Poor), and 401-500 (Severe).',
    formulaOrStandard: 'CPCB National Air Quality Index (NAQI)',
    realWorldContext: 'Bengaluru\'s ambient AQI typically fluctuates between Satisfactory (60-90) during monsoon and Moderate/Poor (140-210) during winter inversion months.',
    keywords: ['aqi', 'air quality index', 'naqi', 'pollution level', 'clean air', 'green zone']
  },
  {
    term: 'Water Quality Index (WQI) & Lake Foaming',
    category: 'Water & Lakes',
    shortDef: 'An assessment of surface water purity measuring dissolved oxygen, fecal coliform, and toxic chemical surfactants.',
    detailedExplanation: 'Bengaluru lake water health is rated on a 0-100 scale based on chemical and biological parameters. Untreated domestic sewage contains heavy concentrations of alkyl benzene sulfonates (detergents) and phosphates. At lake spillway weirs, turbulent churning creates noxious, flammable white chemical foam.',
    formulaOrStandard: 'Class C/D Drinking & Propagation Criteria (KSPCB)',
    realWorldContext: 'Famous incidents at Bellandur Lake and Varthur Lake involve foam spilling over bridges. SustainIQ tracks real-time sewage treatment plant (STP) compliance to measure lake recovery.',
    keywords: ['wqi', 'water quality', 'lake', 'foaming', 'bellandur', 'varthur', 'surfactants', 'stp', 'sewage']
  },
  {
    term: 'Dissolved Oxygen (DO) & BOD',
    category: 'Water & Lakes',
    shortDef: 'Key biological indicators of aquatic lake life and raw municipal sewage contamination.',
    detailedExplanation: 'Dissolved Oxygen (DO) is the amount of oxygen available to fish and aquatic life (safe lakes need >4 mg/L). Biochemical Oxygen Demand (BOD) measures organic sewage: bacteria consume oxygen trying to decompose waste, choking fish when BOD exceeds 3 mg/L.',
    formulaOrStandard: 'Healthy Lake: DO > 4.0 mg/L, BOD < 3.0 mg/L',
    realWorldContext: 'Severely degraded water bodies in Bengaluru often record DO levels dropping to near 0.0 mg/L during summer stagnation.',
    keywords: ['do', 'bod', 'dissolved oxygen', 'biochemical oxygen demand', 'fish kill', 'lake health']
  },
  {
    term: 'Tree Canopy & Miyawaki Micro-Forests',
    category: 'Air & Health',
    shortDef: 'Percentage of ward surface area covered by mature tree crowns, reducing the Urban Heat Island (UHI) effect.',
    detailedExplanation: 'A mature urban tree canopy mitigates localized temperatures by 2–4°C through evapotranspiration, buffers surface flood run-off, and absorbs gaseous nitrogen oxides. Miyawaki forests are ultra-dense native pocket groves planted 30x denser than standard forestry.',
    formulaOrStandard: 'Optimal Urban Forest Target: >33% total ward surface area',
    realWorldContext: 'Old Bengaluru (Basavanagudi, Malleshwaram) maintains 42% canopy; in contrast, tech zones like Electronic City and Whitefield have under 18% canopy.',
    keywords: ['tree canopy', 'trees', 'miyawaki', 'green cover', 'urban heat island', 'uhi', 'shade']
  },
  {
    term: 'Waste Management (WM) & Citizen Deductions',
    category: 'Waste & Civic',
    shortDef: 'The municipal sanitation score dynamically adjusted based on unresolved citizen blackspot reports.',
    detailedExplanation: 'In SustainIQ, a ward\'s Waste Management (WM) score is live: every unresolved citizen complaint (garbage dump, uncleared blackspot, unsegregated waste) directly deducts between 1.5 to 3.5 points from that ward\'s WM pillar. When municipal contractors clear and resolve the issue, points are restored.',
    formulaOrStandard: 'Live WM = Base Score - Σ (Active Report Penalty Weights)',
    realWorldContext: 'This creates direct institutional accountability: citizens filing verifiable grievances immediately trigger visible impact on the ward\'s public dashboard.',
    keywords: ['waste management', 'wm', 'deduction', 'citizen report', 'blackspot', 'garbage', 'solid waste']
  },
  {
    term: 'Segregation at Source & DWCC',
    category: 'Waste & Civic',
    shortDef: 'Mandatory 3-way sorting (Wet, Dry, Sanitary) and Dry Waste Collection Centers in every ward.',
    detailedExplanation: 'Under city Solid Waste Management (SWM) bylaws, households and bulk generators must separate waste into Wet (organic food scraps for composting), Dry (recyclable plastic, paper, metal), and Sanitary/Hazardous. Each ward operates a Dry Waste Collection Center (DWCC) run by waste-picker collectives.',
    formulaOrStandard: 'Solid Waste Management Rules (2016) & City 3-Way Segregation Bylaws',
    realWorldContext: 'Wards with active DWCCs like HSR Layout divert over 75% of waste away from overflowing landfills like Mittaganahalli.',
    keywords: ['segregation', 'dwcc', 'dry waste', 'wet waste', 'composting', 'source segregation']
  },
  {
    term: 'City Municipal Corporation (Urban Local Body)',
    category: 'Civic Bodies',
    shortDef: 'The administrative municipal corporation responsible for Bengaluru\'s civic infrastructure, roads, and waste collection.',
    detailedExplanation: 'The city municipal corporation governs Greater Bengaluru spanning 198 (now reorganized into 225+) wards divided into 8 administrative zones: East, West, South, Mahadevapura, Bommanahalli, Yelahanka, Dasarahalli, and Rajarajeshwarinagar. It manages solid waste management, road maintenance, and urban canopy.',
    formulaOrStandard: 'Municipal Corporation (74th Constitutional Amendment)',
    realWorldContext: 'Municipal contractors carry out daily door-to-door waste collection and storm-water drain (Rajakaluve) desilting.',
    keywords: ['municipal corporation', 'municipality', 'corporation', 'civic body', 'ward commissioner']
  },
  {
    term: 'BWSSB (Bangalore Water Supply and Sewerage Board)',
    category: 'Civic Bodies',
    shortDef: 'The statutory authority responsible for drinking water supply (Cauvery) and municipal wastewater treatment.',
    detailedExplanation: 'BWSSB supplies approximately 1,450 million liters per day (MLD) of treated drinking water pumped from the Cauvery River ~100 km away. It operates underground sewer networks and centralized Sewage Treatment Plants (STPs).',
    formulaOrStandard: 'BWSSB Act, 1964',
    realWorldContext: 'Peripheral wards in 110 villages historically lacked piped BWSSB networks, relying on groundwater and private water tankers.',
    keywords: ['bwssb', 'water board', 'cauvery', 'sewerage', 'drinking water', 'stp']
  },
  {
    term: 'KSPCB (Karnataka State Pollution Control Board)',
    category: 'Civic Bodies',
    shortDef: 'Regulatory environmental watchdog enforcing Water, Air, and Environmental Protection Acts.',
    detailedExplanation: 'KSPCB monitors industrial effluents, ambient Continuous Ambient Air Quality Monitoring Stations (CAAQMS), sewage discharge compliance, and issues closure notices to polluting industries or non-compliant apartments.',
    formulaOrStandard: 'Water (Prevention and Control of Pollution) Act 1974 & Air Act 1981',
    realWorldContext: 'KSPCB continuously samples water across Bellandur, Varthur, Agara, and Sankey tanks to publish lake health bulletins.',
    keywords: ['kspcb', 'pollution board', 'regulatory', 'caaqms', 'compliance', 'effluents']
  },
  {
    term: 'BMRCL & BMTC (Urban Transit Authorities)',
    category: 'Civic Bodies',
    shortDef: 'Bangalore Metro Rail Corporation (Namma Metro) and Bangalore Metropolitan Transport Corporation (Buses).',
    detailedExplanation: 'BMTC operates over 6,500 public buses carrying 3.5+ million daily commuters. BMRCL operates the Purple and Green Namma Metro lines (currently expanding to Pink, Yellow, and Blue lines). Switching from private cars to metro or bus saves 80-92% of commuter carbon emissions.',
    formulaOrStandard: 'Multimodal Integrated Public Transport Framework',
    realWorldContext: 'The Smart Commute view in SustainIQ benchmarks BMTC and Namma Metro routes to show personal reductions in inhaled toxic air.',
    keywords: ['bmrcl', 'bmtc', 'metro', 'bus', 'namma metro', 'public transport', 'commute']
  }
];

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'welcome-1',
    sender: 'assistant',
    text: `Hello! I am your **SustainIQ Civic & Environmental Intelligence Assistant**.\n\nI can explain any technical term, calculation, municipal agency, or environmental metric used across Bengaluru's dashboard. What would you like to know about?`,
    timestamp: 'Just now',
    tags: ['Overview', 'Help'],
    suggestedQuestions: [
      'How is the Sustainability Index (SI) calculated?',
      'What is Inter-Pillar Dispersion (σ)?',
      'What is the difference between PM2.5 and PM10?',
      'Why do citizen complaints reduce ward points?',
      'Who is responsible for lake foaming (BWSSB vs City Municipal)?'
    ]
  }
];

interface TermsAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TermsAssistantDrawer: React.FC<TermsAssistantDrawerProps> = ({
  isOpen,
  onClose
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [inputText, setInputText] = useState('');
  const [activeTab, setActiveTab] = useState<'chat' | 'glossary'>('chat');
  const [searchFilter, setSearchFilter] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && activeTab === 'chat') {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, activeTab]);

  if (!isOpen) return null;

  // Search through glossary terms
  const categories = ['All', 'Math & Formulas', 'Air & Health', 'Water & Lakes', 'Waste & Civic', 'Civic Bodies'];

  const filteredTerms = KNOWLEDGE_BASE.filter(item => {
    const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch = searchFilter === '' || 
      item.term.toLowerCase().includes(searchFilter.toLowerCase()) ||
      item.shortDef.toLowerCase().includes(searchFilter.toLowerCase()) ||
      item.keywords.some(k => k.toLowerCase().includes(searchFilter.toLowerCase()));
    return matchesCat && matchesSearch;
  });

  // Intelligent conversational response generator
  const generateBotReply = (userQuery: string): { replyText: string; suggestedQuestions?: string[] } => {
    const q = userQuery.toLowerCase().trim();

    // Direct term match
    const matchedTerm = KNOWLEDGE_BASE.find(item => 
      item.keywords.some(k => q.includes(k.toLowerCase())) ||
      q.includes(item.term.toLowerCase())
    );

    if (matchedTerm) {
      let text = `### **${matchedTerm.term}**\n\n${matchedTerm.shortDef}\n\n${matchedTerm.detailedExplanation}`;
      
      if (matchedTerm.formulaOrStandard) {
        text += `\n\n**Standard / Formula:**\n\`${matchedTerm.formulaOrStandard}\``;
      }

      text += `\n\n**Bengaluru Civic Context:**\n${matchedTerm.realWorldContext}`;

      const otherSuggestions = KNOWLEDGE_BASE
        .filter(t => t.term !== matchedTerm.term)
        .slice(0, 3)
        .map(t => `What is ${t.term}?`);

      return {
        replyText: text,
        suggestedQuestions: otherSuggestions
      };
    }

    // Generic matching for greetings or broader questions
    if (q.includes('hello') || q.includes('hi') || q.includes('hey')) {
      return {
        replyText: `Hello! I'm here to clarify any questions regarding Bengaluru's urban sustainability metrics, civic jurisdictions, or how the platform's mathematical formulas work. Try asking about **PM2.5**, **Lake Foaming**, **Dispersion Penalty**, or **Citizen Complaints**!`,
        suggestedQuestions: [
          'What is the Sustainability Index (SI)?',
          'What causes Bellandur lake foam?',
          'How do citizen reports deduct ward points?'
        ]
      };
    }

    if (q.includes('ward') || q.includes('jayanagar') || q.includes('bellandur') || q.includes('whitefield')) {
      return {
        replyText: `Bengaluru's 15 monitored wards have divergent scores based on their historical growth:\n\n- **Older Core Wards (Jayanagar, Malleshwaram, Basavanagudi)**: High Tree Canopy (>40%), established underground sewage (BWSSB), but moderate traffic PM2.5.\n- **Tech/Peri-Urban Corridors (Bellandur, Mahadevapura, Whitefield)**: Rapid commercial densification, severe lake effluent stress, low tree cover (<18%), and high diesel freight emissions.\n\nYou can click any ward in the **Overview** or **Ward Analytics** tab to inspect its deep-dive telemetry!`,
        suggestedQuestions: [
          'How does the dispersion penalty work?',
          'What is the difference between PM2.5 and PM10?',
          'How is water quality measured?'
        ]
      };
    }

    // Fallback response with helpful guide
    return {
      replyText: `That's a great question regarding urban environmental management in Bengaluru.\n\nIn the **SustainIQ Platform**, all metrics are anchored across 4 core pillars:\n1. **Air Quality (AQ)**: PM2.5, PM10, and CAAQMS telemetry.\n2. **Water Quality (WQ)**: Lake Dissolved Oxygen, E-Coli, and STP discharge compliance.\n3. **Tree Cover & Ecology (TE)**: Ward canopy percentage and micro-forests.\n4. **Waste Management (WM)**: Source segregation, DWCC coverage, and live citizen grievance deductions.\n\nYou can also browse our complete indexed definitions in the **Glossary** tab above!`,
      suggestedQuestions: [
        'How is the Sustainability Index calculated?',
        'What is Inter-Pillar Dispersion (σ)?',
        'What is the role of Municipal Authorities vs BWSSB?'
      ]
    };
  };

  const handleSendMessage = (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim()) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: text.trim(),
      timestamp: 'Just now'
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');

    // Simulate smart agent processing
    setTimeout(() => {
      const { replyText, suggestedQuestions } = generateBotReply(text);
      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: 'assistant',
        text: replyText,
        timestamp: 'Just now',
        suggestedQuestions
      };
      setMessages(prev => [...prev, botMsg]);
    }, 400);
  };

  const handleResetChat = () => {
    setMessages(INITIAL_MESSAGES);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <div className="relative z-10 w-full max-w-xl bg-slate-900 border-l border-slate-800 shadow-2xl flex flex-col h-full animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-1.5">
                <span>Civic & Sustainability Assistant</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 font-mono font-normal">
                  SustainIQ AI
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Instant explanations for environmental metrics, math, & civic terms
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={handleResetChat}
              title="Reset conversation"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Toggle: Interactive Chat vs Filterable Glossary */}
        <div className="px-4 py-2 bg-slate-900 border-b border-slate-800 flex items-center gap-2">
          <button
            onClick={() => setActiveTab('chat')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'chat'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Bot className="w-3.5 h-3.5" />
            <span>Ask the Assistant</span>
          </button>
          <button
            onClick={() => setActiveTab('glossary')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'glossary'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Complete Glossary ({KNOWLEDGE_BASE.length} terms)</span>
          </button>
        </div>

        {/* Tab 1: Interactive Chat View */}
        {activeTab === 'chat' && (
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Messages Scroll Area */}
            <div className="flex-1 p-4 overflow-y-auto space-y-4">
              {messages.map(msg => (
                <div 
                  key={msg.id} 
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mb-1 px-1">
                    {msg.sender === 'user' ? (
                      <>
                        <span>You</span>
                        <User className="w-3 h-3 text-slate-400" />
                      </>
                    ) : (
                      <>
                        <Bot className="w-3 h-3 text-emerald-400" />
                        <span className="text-emerald-400 font-medium">SustainIQ Assistant</span>
                      </>
                    )}
                  </div>

                  <div className={`p-4 rounded-2xl max-w-[90%] text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                    msg.sender === 'user'
                      ? 'bg-emerald-600 text-white rounded-br-none shadow-md'
                      : 'bg-slate-950/80 text-slate-200 border border-slate-800 rounded-bl-none shadow-sm'
                  }`}>
                    {msg.text}
                  </div>

                  {/* Suggested follow-up prompt chips */}
                  {msg.suggestedQuestions && msg.suggestedQuestions.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5 max-w-[92%]">
                      {msg.suggestedQuestions.map((q, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleSendMessage(q)}
                          className="text-left text-[11px] px-2.5 py-1 rounded-lg bg-slate-850 hover:bg-emerald-500/20 text-slate-300 hover:text-emerald-300 border border-slate-750 hover:border-emerald-500/30 transition-all flex items-center gap-1"
                        >
                          <ChevronRight className="w-3 h-3 text-emerald-400 shrink-0" />
                          <span>{q}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar */}
            <div className="p-3 border-t border-slate-800 bg-slate-950/90">
              <form 
                onSubmit={e => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={inputText}
                  onChange={e => setInputText(e.target.value)}
                  placeholder="Ask about PM2.5, WQI, the formula, lake foam..."
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/50"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim()}
                  className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:hover:bg-emerald-600 text-white shadow-md transition-colors"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
              <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-500 px-1">
                <span>Tip: Click any suggested question above for an immediate briefing</span>
                <button 
                  onClick={() => setActiveTab('glossary')}
                  className="text-emerald-400 hover:underline"
                >
                  Browse all terms
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Filterable Glossary View */}
        {activeTab === 'glossary' && (
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Search & Filter Bar */}
            <div className="p-4 border-b border-slate-800 space-y-3 bg-slate-950/40">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={searchFilter}
                  onChange={e => setSearchFilter(e.target.value)}
                  placeholder="Search terminology, standards, formulas..."
                  className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
                {searchFilter && (
                  <button 
                    onClick={() => setSearchFilter('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 text-xs"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Category Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] whitespace-nowrap font-medium transition-all ${
                      selectedCategory === cat
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-slate-800/80 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Terms List */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3">
              {filteredTerms.length === 0 ? (
                <div className="text-center py-12 text-slate-500 text-xs">
                  No terminology matching "{searchFilter}". Try searching for PM2.5, WQI, or SI.
                </div>
              ) : (
                filteredTerms.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 hover:border-slate-700 transition-all space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold text-white">
                        {item.term}
                      </h3>
                      <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                        {item.category}
                      </span>
                    </div>

                    <p className="text-xs text-emerald-400 font-medium leading-relaxed">
                      {item.shortDef}
                    </p>

                    <p className="text-xs text-slate-300 leading-relaxed">
                      {item.detailedExplanation}
                    </p>

                    {item.formulaOrStandard && (
                      <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 font-mono text-[11px] text-teal-300 overflow-x-auto">
                        {item.formulaOrStandard}
                      </div>
                    )}

                    <div className="text-xs text-slate-400 pt-2 border-t border-slate-900 flex items-start gap-1.5">
                      <Info className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                      <span>{item.realWorldContext}</span>
                    </div>

                    <div className="flex justify-end pt-1">
                      <button
                        onClick={() => {
                          setActiveTab('chat');
                          handleSendMessage(`Can you explain more about ${item.term}?`);
                        }}
                        className="text-[11px] text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1"
                      >
                        <span>Ask assistant about this</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
