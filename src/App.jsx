import { useState, useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Treemap, Legend, ScatterChart, Scatter, ZAxis } from "recharts";

// ============ DATA ============

const PILLARS = {
  "National Competitiveness": { color: "#1a56db", icon: "🏢", short: "NC" },
  "Medical & Health": { color: "#059669", icon: "🏥", short: "MH" },
  "Poverty Reduction": { color: "#d97706", icon: "🌾", short: "PR" },
  "Human Capital": { color: "#9333ea", icon: "🎓", short: "HC" },
};

// Social Listening Data (from combine_table.xlsx)
const socialData = [
  { id: 1, date: "2026-03-01", source: "@molumfestival", topic: "การอบรมเทคโนโลยี VR/AR", pillar: "National Competitiveness", stance: "positive", engagement: 45 },
  { id: 2, date: "2026-02-20", source: "@AcademyOqc", topic: "แผนพัฒนาควอนตัม", pillar: "National Competitiveness", stance: "critical", engagement: 89 },
  { id: 3, date: "2026-02-20", source: "@AcademyOqc", topic: "ตรวจสอบนโยบายควอนตัม", pillar: "National Competitiveness", stance: "critical", engagement: 76 },
  { id: 4, date: "2026-02-20", source: "@AcademyOqc", topic: "ยุทธศาสตร์วิจัยขั้นแนวหน้า", pillar: "Human Capital", stance: "critical", engagement: 112 },
  { id: 5, date: "2026-02-14", source: "@ingshin", topic: "การส่งออกนิวไฮ", pillar: "National Competitiveness", stance: "positive", engagement: 234 },
  { id: 6, date: "2026-02-10", source: "@JRTDesk", topic: "อันดับไทยในด้านต่างๆ", pillar: "National Competitiveness", stance: "neutral", engagement: 156 },
  { id: 7, date: "2026-01-29", source: "@khajochi", topic: "การพัฒนากำลังคน AI", pillar: "Human Capital", stance: "positive", engagement: 312 },
  { id: 8, date: "2026-01-25", source: "@PravitR", topic: "ย้ายชุมชนคลองเตย", pillar: "Poverty Reduction", stance: "critical", engagement: 445 },
  { id: 9, date: "2025-12-15", source: "@BitcoinAddictTH", topic: "Ethereum & Quantum Resistance", pillar: "National Competitiveness", stance: "neutral", engagement: 523 },
  { id: 10, date: "2025-11-20", source: "@greyvese", topic: "Digital Nomad ไทย", pillar: "National Competitiveness", stance: "positive", engagement: 287 },
  { id: 11, date: "2025-10-30", source: "@corella_edu", topic: "คนเก่งไม่กลับไทย", pillar: "Human Capital", stance: "critical", engagement: 678 },
  { id: 12, date: "2025-10-28", source: "@NXPO_TH", topic: "วิสัยทัศน์ Biotech", pillar: "National Competitiveness", stance: "positive", engagement: 198 },
  { id: 13, date: "2026-02-28", source: "@naewna_news", topic: "เงินเดือนต่ำในไทย", pillar: "Human Capital", stance: "critical", engagement: 890 },
  { id: 14, date: "2026-02-27", source: "@VoiceTVOfficial", topic: "นโยบาย AI", pillar: "National Competitiveness", stance: "neutral", engagement: 567 },
  { id: 15, date: "2026-02-26", source: "@PheuThaiParty", topic: "AI เป็นยุทธศาสตร์ชาติ", pillar: "National Competitiveness", stance: "positive", engagement: 345 },
  { id: 16, date: "2026-02-25", source: "@the101world", topic: "ระบบไทยเป็นปัญหา", pillar: "Human Capital", stance: "critical", engagement: 723 },
  { id: 17, date: "2025-09-15", source: "@Jackchattarin", topic: "Biotech EEC", pillar: "National Competitiveness", stance: "positive", engagement: 156 },
  { id: 18, date: "2026-01-15", source: "@trendforMFP", topic: "AI พรรคประชาชน", pillar: "National Competitiveness", stance: "positive", engagement: 432 },
  { id: 19, date: "2026-02-22", source: "@PriewPeter", topic: "ผลกระทบ AI ต่อการจ้างงาน", pillar: "Poverty Reduction", stance: "critical", engagement: 567 },
  { id: 20, date: "2026-01-10", source: "@molumfestival", topic: "Soft Power อีสาน", pillar: "Poverty Reduction", stance: "positive", engagement: 234 },
];

// Expert/Politician Data (from all_segment_1_2_3.xlsx)
const expertData = [
  { name: "ดร.สันติธาร เสถียรไทย", role: "ผู้ทรงคุณวุฒิ", segment: 1, comments: 15, themes: ["เศรษฐกิจ", "Global", "Care Economy"], pillars: ["National Competitiveness", "Medical & Health"], stance: "reform", influence: 92 },
  { name: "คุณเทวินทร์ วงศ์วานิช", role: "ผู้ทรงคุณวุฒิ", segment: 2, comments: 19, themes: ["พลังงาน", "ดิจิทัล", "SMEs"], pillars: ["National Competitiveness"], stance: "pragmatic", influence: 88 },
  { name: "นายณัฐพงษ์ เรืองปัญญาวุฒิ", role: "นักการเมือง", segment: 2, comments: 20, themes: ["AI", "R&D", "ดิจิทัล"], pillars: ["National Competitiveness", "Human Capital"], stance: "progressive", influence: 95 },
  { name: "Ms. Michael Friberg-Storey", role: "UNRC", segment: 1, comments: 18, themes: ["SDGs", "Sustainability", "Inclusivity"], pillars: ["Poverty Reduction", "Human Capital"], stance: "international", influence: 78 },
  { name: "คุณหญิงสุดารัตน์ เกยุราพันธุ์", role: "นักการเมือง", segment: 2, comments: 16, themes: ["เกษตร", "ท่องเที่ยว", "สวัสดิการ"], pillars: ["Poverty Reduction", "National Competitiveness"], stance: "populist", influence: 85 },
  { name: "ดร.สมเกียรติ ตั้งกิจวาณิชย์", role: "ผู้ทรงคุณวุฒิ", segment: 2, comments: 15, themes: ["การแข่งขัน", "R&D", "ปฏิรูป"], pillars: ["National Competitiveness", "Human Capital"], stance: "reform", influence: 94 },
  { name: "ดร.วิรไท สันติประภพ", role: "ผู้ทรงคุณวุฒิ", segment: 2, comments: 15, themes: ["การเงิน", "การคลัง", "SMEs"], pillars: ["National Competitiveness", "Poverty Reduction"], stance: "technocrat", influence: 91 },
  { name: "คุณอภิสิทธิ์ เวชชาชีวะ", role: "นักการเมือง", segment: 2, comments: 14, themes: ["การศึกษา", "สวัสดิการ", "ธรรมาภิบาล"], pillars: ["Human Capital", "Poverty Reduction"], stance: "moderate", influence: 82 },
  { name: "คุณวราวุธ ศิลปอาชา", role: "นักการเมือง", segment: 1, comments: 13, themes: ["สิ่งแวดล้อม", "พลังงาน", "ยั่งยืน"], pillars: ["National Competitiveness", "Poverty Reduction"], stance: "green", influence: 80 },
  { name: "Mr. Anouj Mehta", role: "ADB", segment: 1, comments: 16, themes: ["Infrastructure", "Green Finance", "Regional"], pillars: ["National Competitiveness", "Poverty Reduction"], stance: "international", influence: 75 },
  { name: "ลธก.ปรเมธี วิมลศิริ", role: "ข้าราชการ", segment: 3, comments: 16, themes: ["PMU", "M&E", "งบประมาณ"], pillars: ["Human Capital"], stance: "bureaucratic", influence: 87 },
  { name: "ศ.พิเศษ ดร.ทศพร ศิริสัมพันธ์", role: "ผู้ทรงคุณวุฒิ", segment: 3, comments: 15, themes: ["ปฏิรูป", "ติดตามผล", "ธรรมาภิบาล"], pillars: ["Human Capital"], stance: "reform", influence: 90 },
  { name: "ดร.สันติธาร เสถียรไทย", role: "ผู้ทรงคุณวุฒิ", segment: 2, comments: 15, themes: ["เศรษฐกิจ", "Antifragile", "Global"], pillars: ["National Competitiveness"], stance: "reform", influence: 92 },
  { name: "ศ.ดร.สกนธ์ วรัญญูวัฒนา", role: "ผู้ทรงคุณวุฒิ", segment: 2, comments: 15, themes: ["การคลัง", "ภาษี", "เหลื่อมล้ำ"], pillars: ["Poverty Reduction", "National Competitiveness"], stance: "progressive", influence: 86 },
  { name: "อนุทิน ชาญวีรกูล", role: "นักการเมือง", segment: 2, comments: 12, themes: ["สาธารณสุข", "สวัสดิการ", "ท้องถิ่น"], pillars: ["Medical & Health", "Poverty Reduction"], stance: "pragmatic", influence: 83 },
  { name: "นายชวน หลีกภัย", role: "นักการเมือง", segment: 1, comments: 10, themes: ["ธรรมาภิบาล", "การศึกษา", "คุณธรรม"], pillars: ["Human Capital"], stance: "conservative", influence: 76 },
  { name: "ดร.คณิศ แสงสุพรรณ", role: "ผู้ทรงคุณวุฒิ", segment: 2, comments: 13, themes: ["EEC", "อุตสาหกรรม", "FDI"], pillars: ["National Competitiveness"], stance: "pragmatic", influence: 85 },
  { name: "พีระพันธุ์ สาลีรัฐวิภาค", role: "นักการเมือง", segment: 2, comments: 10, themes: ["พลังงาน", "กฎหมาย", "ปฏิรูป"], pillars: ["National Competitiveness"], stance: "reform", influence: 79 },
  { name: "อ.พีระ เจริญพร", role: "ผู้ทรงคุณวุฒิ", segment: 2, comments: 14, themes: ["แรงงาน", "ทักษะ", "การศึกษา"], pillars: ["Human Capital"], stance: "progressive", influence: 81 },
  { name: "ผศ.ดร.ธานี ชัยวัฒน์", role: "ผู้ทรงคุณวุฒิ", segment: 2, comments: 12, themes: ["พฤติกรรม", "ค่านิยม", "สังคม"], pillars: ["Human Capital", "Poverty Reduction"], stance: "academic", influence: 77 },
];

// SRI Plan Programs mapping
const sriPrograms = [
  { name: "วัคซีน / ATMPs / จีโนมิกส์", pillar: "Medical & Health", type: "Continuity", fund: "SF" },
  { name: "Functional Food / Novel Food", pillar: "National Competitiveness", type: "Continuity", fund: "SF" },
  { name: "เกษตรและเกษตรแปรรูป", pillar: "Poverty Reduction", type: "Continuity", fund: "SF" },
  { name: "เศรษฐกิจสร้างสรรค์", pillar: "National Competitiveness", type: "Continuity", fund: "SF" },
  { name: "พลังงานสะอาด", pillar: "National Competitiveness", type: "Continuity", fund: "SF" },
  { name: "โครงสร้างพื้นฐาน AI", pillar: "National Competitiveness", type: "Continuity", fund: "SF" },
  { name: "ระบบโลจิสติกส์", pillar: "National Competitiveness", type: "Continuity", fund: "SF" },
  { name: "สังคมสูงวัย", pillar: "Medical & Health", type: "Continuity", fund: "SF" },
  { name: "ความยากจน / เศรษฐกิจฐานราก", pillar: "Poverty Reduction", type: "Continuity", fund: "SF" },
  { name: "ภัยพิบัติ / สิ่งแวดล้อม", pillar: "Poverty Reduction", type: "Continuity", fund: "SF" },
  { name: "สมุนไพร", pillar: "Medical & Health", type: "Redesign", fund: "SF" },
  { name: "การท่องเที่ยว", pillar: "National Competitiveness", type: "Redesign", fund: "SF" },
  { name: "Smart Farming", pillar: "Poverty Reduction", type: "Redesign", fund: "SF" },
  { name: "ยานยนต์ไฟฟ้า (EV)", pillar: "National Competitiveness", type: "Redesign", fund: "SF" },
  { name: "ระบบราง", pillar: "National Competitiveness", type: "Redesign", fund: "SF" },
  { name: "กำลังคน ววน. ทักษะสูง", pillar: "Human Capital", type: "Continuity", fund: "FF" },
  { name: "นักวิจัยรุ่นใหม่", pillar: "Human Capital", type: "Continuity", fund: "FF" },
  { name: "วิจัยขั้นแนวหน้า", pillar: "Human Capital", type: "Continuity", fund: "FF" },
  { name: "ความร่วมมือนานาชาติ", pillar: "Human Capital", type: "Continuity", fund: "FF" },
  { name: "วิจัยเชิงพื้นที่", pillar: "Poverty Reduction", type: "Continuity", fund: "FF" },
];

// Linkage matrix: which expert topics map to which SRI programs
const linkages = [
  { expert: "ดร.สันติธาร เสถียรไทย", program: "Functional Food / Novel Food", strength: 0.7 },
  { expert: "ดร.สันติธาร เสถียรไทย", program: "การท่องเที่ยว", strength: 0.8 },
  { expert: "นายณัฐพงษ์ เรืองปัญญาวุฒิ", program: "โครงสร้างพื้นฐาน AI", strength: 0.95 },
  { expert: "นายณัฐพงษ์ เรืองปัญญาวุฒิ", program: "กำลังคน ววน. ทักษะสูง", strength: 0.85 },
  { expert: "ดร.สมเกียรติ ตั้งกิจวาณิชย์", program: "โครงสร้างพื้นฐาน AI", strength: 0.8 },
  { expert: "ดร.สมเกียรติ ตั้งกิจวาณิชย์", program: "วิจัยขั้นแนวหน้า", strength: 0.9 },
  { expert: "คุณเทวินทร์ วงศ์วานิช", program: "พลังงานสะอาด", strength: 0.9 },
  { expert: "คุณเทวินทร์ วงศ์วานิช", program: "ยานยนต์ไฟฟ้า (EV)", strength: 0.7 },
  { expert: "คุณหญิงสุดารัตน์ เกยุราพันธุ์", program: "เกษตรและเกษตรแปรรูป", strength: 0.85 },
  { expert: "คุณหญิงสุดารัตน์ เกยุราพันธุ์", program: "ความยากจน / เศรษฐกิจฐานราก", strength: 0.9 },
  { expert: "คุณวราวุธ ศิลปอาชา", program: "ภัยพิบัติ / สิ่งแวดล้อม", strength: 0.95 },
  { expert: "คุณวราวุธ ศิลปอาชา", program: "พลังงานสะอาด", strength: 0.8 },
  { expert: "อนุทิน ชาญวีรกูล", program: "สังคมสูงวัย", strength: 0.85 },
  { expert: "อนุทิน ชาญวีรกูล", program: "วัคซีน / ATMPs / จีโนมิกส์", strength: 0.75 },
  { expert: "ดร.วิรไท สันติประภพ", program: "ระบบโลจิสติกส์", strength: 0.65 },
  { expert: "ดร.คณิศ แสงสุพรรณ", program: "เศรษฐกิจสร้างสรรค์", strength: 0.7 },
  { expert: "อ.พีระ เจริญพร", program: "กำลังคน ววน. ทักษะสูง", strength: 0.9 },
  { expert: "อ.พีระ เจริญพร", program: "นักวิจัยรุ่นใหม่", strength: 0.85 },
];

// Social-SRI linkages
const socialSriLinks = [
  { social_topic: "นโยบาย AI", program: "โครงสร้างพื้นฐาน AI", strength: 0.95 },
  { social_topic: "AI เป็นยุทธศาสตร์ชาติ", program: "โครงสร้างพื้นฐาน AI", strength: 0.9 },
  { social_topic: "การพัฒนากำลังคน AI", program: "กำลังคน ววน. ทักษะสูง", strength: 0.95 },
  { social_topic: "คนเก่งไม่กลับไทย", program: "กำลังคน ววน. ทักษะสูง", strength: 0.8 },
  { social_topic: "แผนพัฒนาควอนตัม", program: "วิจัยขั้นแนวหน้า", strength: 0.85 },
  { social_topic: "Biotech EEC", program: "Functional Food / Novel Food", strength: 0.7 },
  { social_topic: "วิสัยทัศน์ Biotech", program: "วัคซีน / ATMPs / จีโนมิกส์", strength: 0.8 },
  { social_topic: "ผลกระทบ AI ต่อการจ้างงาน", program: "กำลังคน ววน. ทักษะสูง", strength: 0.75 },
  { social_topic: "Soft Power อีสาน", program: "เศรษฐกิจสร้างสรรค์", strength: 0.85 },
  { social_topic: "Digital Nomad ไทย", program: "การท่องเที่ยว", strength: 0.7 },
  { social_topic: "เงินเดือนต่ำในไทย", program: "นักวิจัยรุ่นใหม่", strength: 0.6 },
  { social_topic: "ย้ายชุมชนคลองเตย", program: "ความยากจน / เศรษฐกิจฐานราก", strength: 0.65 },
];

// ============ COMPONENTS ============

const TABS = ["Overview", "Social × SRI", "Expert × SRI", "Gap Analysis", "Network"];

const StanceBadge = ({ stance }) => {
  const colors = {
    positive: "bg-emerald-100 text-emerald-800",
    critical: "bg-rose-100 text-rose-800",
    neutral: "bg-slate-100 text-slate-700",
    reform: "bg-blue-100 text-blue-800",
    progressive: "bg-violet-100 text-violet-800",
    pragmatic: "bg-amber-100 text-amber-800",
    populist: "bg-orange-100 text-orange-800",
    technocrat: "bg-cyan-100 text-cyan-800",
    international: "bg-indigo-100 text-indigo-800",
    moderate: "bg-gray-100 text-gray-700",
    conservative: "bg-stone-100 text-stone-700",
    green: "bg-lime-100 text-lime-800",
    bureaucratic: "bg-zinc-100 text-zinc-700",
    academic: "bg-teal-100 text-teal-800",
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${colors[stance] || "bg-gray-100 text-gray-700"}`}>
      {stance}
    </span>
  );
};

const PillarBadge = ({ pillar }) => {
  const p = PILLARS[pillar];
  if (!p) return null;
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium" style={{ backgroundColor: p.color + "18", color: p.color }}>
      {p.icon} {p.short}
    </span>
  );
};

// ============ TAB: OVERVIEW ============
const OverviewTab = () => {
  const pillarCounts = Object.keys(PILLARS).map(p => ({
    name: p,
    short: PILLARS[p].short,
    social: socialData.filter(s => s.pillar === p).length,
    experts: [...new Set(expertData.filter(e => e.pillars.includes(p)).map(e => e.name))].length,
    programs: sriPrograms.filter(s => s.pillar === p).length,
    color: PILLARS[p].color,
  }));

  const stanceDist = {};
  socialData.forEach(s => { stanceDist[s.stance] = (stanceDist[s.stance] || 0) + 1; });
  const stanceData = Object.entries(stanceDist).map(([k, v]) => ({ name: k, value: v }));
  const stanceColors = { positive: "#10b981", critical: "#f43f5e", neutral: "#94a3b8" };

  const timeData = {};
  socialData.forEach(s => {
    const m = s.date.slice(0, 7);
    if (!timeData[m]) timeData[m] = { month: m, posts: 0, engagement: 0 };
    timeData[m].posts++;
    timeData[m].engagement += s.engagement;
  });
  const timeline = Object.values(timeData).sort((a, b) => a.month.localeCompare(b.month));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-4 gap-3">
        {pillarCounts.map(p => (
          <div key={p.name} className="rounded-xl p-4 border" style={{ borderColor: p.color + "40", background: p.color + "08" }}>
            <div className="text-2xl font-bold" style={{ color: p.color }}>{p.social + p.experts}</div>
            <div className="text-xs text-gray-500 mt-1">{PILLARS[p.name].icon} {p.short}</div>
            <div className="mt-2 flex gap-2 text-xs text-gray-600">
              <span>Social: {p.social}</span>
              <span>Experts: {p.experts}</span>
            </div>
            <div className="text-xs text-gray-400 mt-1">{p.programs} แผนงาน</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Pillar Distribution — Social vs Expert</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={pillarCounts} layout="vertical">
              <XAxis type="number" tick={{ fontSize: 10 }} />
              <YAxis dataKey="short" type="category" tick={{ fontSize: 11 }} width={30} />
              <Tooltip />
              <Bar dataKey="social" name="Social Posts" stackId="a" fill="#3b82f6" radius={[0, 0, 0, 0]} />
              <Bar dataKey="experts" name="Experts" stackId="a" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
              <Legend wrapperStyle={{ fontSize: 10 }} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl border p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Social Stance Distribution</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={stanceData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`} labelLine={{ strokeWidth: 1 }}>
                {stanceData.map((entry, i) => (
                  <Cell key={i} fill={stanceColors[entry.name] || "#94a3b8"} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-xl border p-4">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Timeline — Social Engagement</h3>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={timeline}>
            <XAxis dataKey="month" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip />
            <Bar dataKey="engagement" fill="#6366f1" radius={[4, 4, 0, 0]}>
              {timeline.map((_, i) => <Cell key={i} fill={i === timeline.length - 1 ? "#4f46e5" : "#a5b4fc"} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

// ============ TAB: SOCIAL × SRI ============
const SocialSriTab = () => {
  const [selectedPillar, setSelectedPillar] = useState("all");

  const filtered = selectedPillar === "all" ? socialData : socialData.filter(s => s.pillar === selectedPillar);

  const programEngagement = {};
  socialSriLinks.forEach(link => {
    const social = socialData.find(s => s.topic === link.social_topic);
    if (social) {
      if (!programEngagement[link.program]) programEngagement[link.program] = { name: link.program, engagement: 0, posts: 0, avgStrength: 0 };
      programEngagement[link.program].engagement += social.engagement;
      programEngagement[link.program].posts++;
      programEngagement[link.program].avgStrength += link.strength;
    }
  });
  Object.values(programEngagement).forEach(p => { p.avgStrength = p.avgStrength / p.posts; });
  const programData = Object.values(programEngagement).sort((a, b) => b.engagement - a.engagement);

  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap">
        <button onClick={() => setSelectedPillar("all")} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${selectedPillar === "all" ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>All Pillars</button>
        {Object.entries(PILLARS).map(([k, v]) => (
          <button key={k} onClick={() => setSelectedPillar(k)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${selectedPillar === k ? "text-white" : "text-gray-600 hover:opacity-80"}`} style={selectedPillar === k ? { backgroundColor: v.color } : { backgroundColor: v.color + "15" }}>
            {v.icon} {v.short}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">SRI Programs — Social Engagement</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={programData} layout="vertical">
              <XAxis type="number" tick={{ fontSize: 10 }} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 9 }} width={120} />
              <Tooltip formatter={(v) => v.toLocaleString()} />
              <Bar dataKey="engagement" radius={[0, 4, 4, 0]}>
                {programData.map((entry, i) => {
                  const prog = sriPrograms.find(p => p.name === entry.name);
                  return <Cell key={i} fill={prog ? PILLARS[prog.pillar]?.color || "#6366f1" : "#6366f1"} />;
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl border p-4 overflow-auto" style={{ maxHeight: 340 }}>
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Social → SRI Linkage Map</h3>
          <div className="space-y-2">
            {socialSriLinks.map((link, i) => {
              const social = socialData.find(s => s.topic === link.social_topic);
              const prog = sriPrograms.find(p => p.name === link.program);
              if (!social) return null;
              return (
                <div key={i} className="flex items-center gap-2 text-xs p-2 rounded-lg bg-gray-50 hover:bg-gray-100 transition">
                  <div className="flex-1 truncate font-medium text-gray-700">{link.social_topic}</div>
                  <div className="flex-shrink-0">
                    <div className="w-16 h-1.5 rounded-full bg-gray-200 overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${link.strength * 100}%`, backgroundColor: prog ? PILLARS[prog.pillar]?.color : "#6366f1" }} />
                    </div>
                  </div>
                  <div className="flex-shrink-0 text-gray-400">→</div>
                  <div className="flex-1 truncate text-gray-600">{link.program}</div>
                  {prog && <PillarBadge pillar={prog.pillar} />}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border p-4">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Top Social Posts by Engagement</h3>
        <div className="space-y-1.5">
          {filtered.sort((a, b) => b.engagement - a.engagement).slice(0, 8).map(post => (
            <div key={post.id} className="flex items-center gap-3 text-xs p-2 rounded-lg hover:bg-gray-50">
              <span className="text-gray-400 w-16">{post.date.slice(5)}</span>
              <span className="font-medium text-blue-600 w-28 truncate">{post.source}</span>
              <span className="flex-1 truncate text-gray-700">{post.topic}</span>
              <StanceBadge stance={post.stance} />
              <PillarBadge pillar={post.pillar} />
              <span className="text-gray-500 w-12 text-right">{post.engagement}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ============ TAB: EXPERT × SRI ============
const ExpertSriTab = () => {
  const [sortBy, setSortBy] = useState("influence");
  const uniqueExperts = [...new Map(expertData.map(e => [e.name, e])).values()];
  const sorted = [...uniqueExperts].sort((a, b) => sortBy === "influence" ? b.influence - a.influence : b.comments - a.comments);

  const radarData = Object.keys(PILLARS).map(p => ({
    pillar: PILLARS[p].short,
    experts: uniqueExperts.filter(e => e.pillars.includes(p)).length,
    programs: sriPrograms.filter(s => s.pillar === p).length,
    linkages: linkages.filter(l => {
      const prog = sriPrograms.find(s => s.name === l.program);
      return prog && prog.pillar === p;
    }).length,
  }));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2 bg-white rounded-xl border p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-gray-700">Expert/Politician — SRI Alignment</h3>
            <div className="flex gap-1">
              <button onClick={() => setSortBy("influence")} className={`px-2 py-1 rounded text-xs ${sortBy === "influence" ? "bg-indigo-100 text-indigo-700" : "text-gray-500"}`}>By Influence</button>
              <button onClick={() => setSortBy("comments")} className={`px-2 py-1 rounded text-xs ${sortBy === "comments" ? "bg-indigo-100 text-indigo-700" : "text-gray-500"}`}>By Comments</button>
            </div>
          </div>
          <div className="space-y-1.5 overflow-auto" style={{ maxHeight: 400 }}>
            {sorted.map((expert, i) => {
              const myLinks = linkages.filter(l => l.expert === expert.name);
              return (
                <div key={i} className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-gray-50 border border-transparent hover:border-gray-200 transition">
                  <div className="w-6 text-center">
                    <div className="text-lg font-bold" style={{ color: expert.influence > 90 ? "#4f46e5" : expert.influence > 85 ? "#6366f1" : "#94a3b8" }}>
                      {i + 1}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm text-gray-800 truncate">{expert.name}</span>
                      <span className="text-xs text-gray-400">{expert.role}</span>
                      <StanceBadge stance={expert.stance} />
                    </div>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {expert.pillars.map(p => <PillarBadge key={p} pillar={p} />)}
                    </div>
                    {myLinks.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {myLinks.map((l, j) => (
                          <span key={j} className="inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-600">
                            → {l.program} <span className="text-indigo-400">({Math.round(l.strength * 100)}%)</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex-shrink-0 text-right">
                    <div className="text-xs text-gray-400">Influence</div>
                    <div className="text-lg font-bold text-indigo-600">{expert.influence}</div>
                    <div className="text-xs text-gray-400">{expert.comments} comments</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-xl border p-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Pillar Coverage Radar</h3>
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={radarData}>
                <PolarGrid strokeDasharray="3 3" />
                <PolarAngleAxis dataKey="pillar" tick={{ fontSize: 11 }} />
                <PolarRadiusAxis tick={{ fontSize: 9 }} />
                <Radar name="Experts" dataKey="experts" stroke="#6366f1" fill="#6366f1" fillOpacity={0.3} />
                <Radar name="Programs" dataKey="programs" stroke="#10b981" fill="#10b981" fillOpacity={0.2} />
                <Radar name="Linkages" dataKey="linkages" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.15} />
                <Legend wrapperStyle={{ fontSize: 10 }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-xl border p-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-2">Role Breakdown</h3>
            {["ผู้ทรงคุณวุฒิ", "นักการเมือง", "ข้าราชการ"].map(role => {
              const count = uniqueExperts.filter(e => e.role === role).length;
              const avg = uniqueExperts.filter(e => e.role === role).reduce((s, e) => s + e.influence, 0) / (count || 1);
              return (
                <div key={role} className="flex items-center gap-2 py-1.5">
                  <span className="text-xs text-gray-600 w-24">{role}</span>
                  <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full bg-indigo-500" style={{ width: `${(count / uniqueExperts.length) * 100}%` }} />
                  </div>
                  <span className="text-xs text-gray-500 w-8">{count}</span>
                  <span className="text-xs text-indigo-500 w-10">avg {Math.round(avg)}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============ TAB: GAP ANALYSIS ============
const GapTab = () => {
  const programAnalysis = sriPrograms.map(prog => {
    const expertLinks = linkages.filter(l => l.program === prog.name);
    const socialLinks = socialSriLinks.filter(l => l.program === prog.name);
    const totalEngagement = socialLinks.reduce((sum, l) => {
      const social = socialData.find(s => s.topic === l.social_topic);
      return sum + (social ? social.engagement : 0);
    }, 0);

    return {
      ...prog,
      expertCount: expertLinks.length,
      socialCount: socialLinks.length,
      totalEngagement,
      avgStrength: expertLinks.length > 0 ? expertLinks.reduce((s, l) => s + l.strength, 0) / expertLinks.length : 0,
      coverage: (expertLinks.length > 0 ? 0.5 : 0) + (socialLinks.length > 0 ? 0.5 : 0),
    };
  });

  const gaps = programAnalysis.filter(p => p.coverage < 0.5);
  const wellCovered = programAnalysis.filter(p => p.coverage >= 0.5).sort((a, b) => b.totalEngagement - a.totalEngagement);

  const treemapData = programAnalysis.map(p => ({
    name: p.name.length > 15 ? p.name.slice(0, 15) + "..." : p.name,
    fullName: p.name,
    size: Math.max(p.totalEngagement + p.expertCount * 100, 50),
    coverage: p.coverage,
    pillar: p.pillar,
  }));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-1">Coverage Gaps</h3>
          <p className="text-xs text-gray-400 mb-3">แผนงานที่ยังไม่มีการพูดถึงมากนักใน Social / Expert</p>
          <div className="space-y-2">
            {gaps.map((g, i) => (
              <div key={i} className="p-3 rounded-lg border border-rose-200 bg-rose-50">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-sm font-medium text-gray-800">{g.name}</span>
                    <div className="flex gap-2 mt-1">
                      <PillarBadge pillar={g.pillar} />
                      <span className="text-xs px-2 py-0.5 rounded bg-gray-100 text-gray-500">{g.type}</span>
                      <span className="text-xs px-2 py-0.5 rounded bg-gray-100 text-gray-500">{g.fund}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-rose-500 font-medium">Low Coverage</div>
                    <div className="text-xs text-gray-400">Expert: {g.expertCount} | Social: {g.socialCount}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-1">Well Covered Programs</h3>
          <p className="text-xs text-gray-400 mb-3">แผนงานที่มี engagement สูงจากทั้ง Expert และ Social</p>
          <div className="space-y-2">
            {wellCovered.map((g, i) => (
              <div key={i} className="p-3 rounded-lg border border-emerald-200 bg-emerald-50">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-sm font-medium text-gray-800">{g.name}</span>
                    <div className="flex gap-2 mt-1">
                      <PillarBadge pillar={g.pillar} />
                      <span className="text-xs px-2 py-0.5 rounded bg-gray-100 text-gray-500">{g.type}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-emerald-600">{g.totalEngagement.toLocaleString()}</div>
                    <div className="text-xs text-gray-400">Expert: {g.expertCount} | Social: {g.socialCount}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border p-4">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Program Coverage Scatter — Engagement vs Expert Support</h3>
        <ResponsiveContainer width="100%" height={250}>
          <ScatterChart>
            <XAxis type="number" dataKey="totalEngagement" name="Social Engagement" tick={{ fontSize: 10 }} label={{ value: "Social Engagement", position: "bottom", fontSize: 10 }} />
            <YAxis type="number" dataKey="expertCount" name="Expert Links" tick={{ fontSize: 10 }} label={{ value: "Expert Links", angle: -90, position: "left", fontSize: 10 }} />
            <ZAxis type="number" range={[40, 200]} />
            <Tooltip content={({ payload }) => {
              if (!payload?.length) return null;
              const d = payload[0].payload;
              return (
                <div className="bg-white p-2 rounded shadow border text-xs">
                  <div className="font-medium">{d.name}</div>
                  <div>Engagement: {d.totalEngagement.toLocaleString()}</div>
                  <div>Expert Links: {d.expertCount}</div>
                  <div>Type: {d.type} ({d.fund})</div>
                </div>
              );
            }} />
            <Scatter data={programAnalysis}>
              {programAnalysis.map((entry, i) => (
                <Cell key={i} fill={PILLARS[entry.pillar]?.color || "#6366f1"} opacity={0.7} />
              ))}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

// ============ TAB: NETWORK ============
const NetworkTab = () => {
  const uniqueExperts = [...new Map(expertData.map(e => [e.name, e])).values()];

  // Build adjacency - experts connected through shared pillars
  const connections = [];
  for (let i = 0; i < uniqueExperts.length; i++) {
    for (let j = i + 1; j < uniqueExperts.length; j++) {
      const shared = uniqueExperts[i].pillars.filter(p => uniqueExperts[j].pillars.includes(p));
      if (shared.length > 0) {
        connections.push({ from: uniqueExperts[i].name, to: uniqueExperts[j].name, shared });
      }
    }
  }

  // Sankey-like flow visualization
  const flowData = [];
  uniqueExperts.forEach(e => {
    e.pillars.forEach(p => {
      const existing = flowData.find(f => f.pillar === p && f.role === e.role);
      if (existing) existing.count++;
      else flowData.push({ pillar: p, role: e.role, count: 1 });
    });
  });

  // Cross-pillar bridges
  const bridges = uniqueExperts.filter(e => e.pillars.length > 1).sort((a, b) => b.influence - a.influence);

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border p-4">
        <h3 className="text-sm font-semibold text-gray-700 mb-1">Cross-Pillar Bridge Connectors</h3>
        <p className="text-xs text-gray-400 mb-3">บุคคลที่เชื่อมโยงข้าม Pillar — สำคัญสำหรับ Multiple PMUs Collaboration</p>
        <div className="grid grid-cols-2 gap-2">
          {bridges.map((b, i) => (
            <div key={i} className="p-3 rounded-lg border bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-200">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-sm text-gray-800">{b.name}</div>
                  <div className="flex items-center gap-1 mt-1">
                    <span className="text-xs text-gray-400">{b.role}</span>
                    <StanceBadge stance={b.stance} />
                  </div>
                </div>
                <div className="text-lg font-bold text-indigo-600">{b.influence}</div>
              </div>
              <div className="flex gap-1 mt-2">
                {b.pillars.map(p => <PillarBadge key={p} pillar={p} />)}
              </div>
              <div className="flex flex-wrap gap-1 mt-1.5">
                {b.themes.map((t, j) => (
                  <span key={j} className="text-xs px-1.5 py-0.5 rounded bg-white text-gray-500">{t}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Role × Pillar Flow</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={Object.keys(PILLARS).map(p => {
              const obj = { pillar: PILLARS[p].short };
              ["ผู้ทรงคุณวุฒิ", "นักการเมือง", "ข้าราชการ", "UNRC", "ADB"].forEach(r => {
                obj[r] = flowData.find(f => f.pillar === p && f.role === r)?.count || 0;
              });
              return obj;
            })}>
              <XAxis dataKey="pillar" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Bar dataKey="ผู้ทรงคุณวุฒิ" stackId="a" fill="#6366f1" />
              <Bar dataKey="นักการเมือง" stackId="a" fill="#f59e0b" />
              <Bar dataKey="ข้าราชการ" stackId="a" fill="#64748b" />
              <Bar dataKey="UNRC" stackId="a" fill="#06b6d4" />
              <Bar dataKey="ADB" stackId="a" fill="#10b981" />
              <Legend wrapperStyle={{ fontSize: 10 }} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl border p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Expert Influence × Comments</h3>
          <ResponsiveContainer width="100%" height={220}>
            <ScatterChart>
              <XAxis type="number" dataKey="comments" name="Comments" tick={{ fontSize: 10 }} label={{ value: "Comments", position: "bottom", fontSize: 10 }} />
              <YAxis type="number" dataKey="influence" name="Influence" tick={{ fontSize: 10 }} domain={[70, 100]} label={{ value: "Influence", angle: -90, position: "left", fontSize: 10 }} />
              <Tooltip content={({ payload }) => {
                if (!payload?.length) return null;
                const d = payload[0].payload;
                return (
                  <div className="bg-white p-2 rounded shadow border text-xs">
                    <div className="font-medium">{d.name}</div>
                    <div>{d.role} • {d.stance}</div>
                    <div>Influence: {d.influence} | Comments: {d.comments}</div>
                  </div>
                );
              }} />
              <Scatter data={uniqueExperts}>
                {uniqueExperts.map((e, i) => (
                  <Cell key={i} fill={e.role === "นักการเมือง" ? "#f59e0b" : e.role === "ผู้ทรงคุณวุฒิ" ? "#6366f1" : "#94a3b8"} opacity={0.8} />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-xl border p-4">
        <h3 className="text-sm font-semibold text-gray-700 mb-2">Key Insight — Social ↔ Expert Convergence</h3>
        <div className="grid grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-blue-50 border border-blue-200">
            <div className="font-semibold text-blue-800 mb-1">🔥 High Convergence</div>
            <div className="text-blue-700">AI / Digital Infrastructure — ทั้ง social discourse และผู้ทรงคุณวุฒิเน้นหนัก สอดคล้องกับ Pillar 1 และ Continuity programs</div>
          </div>
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200">
            <div className="font-semibold text-amber-800 mb-1">⚠️ Divergence</div>
            <div className="text-amber-700">Human Capital — Social เน้น brain drain / เงินเดือนต่ำ แต่ Expert เน้น ปฏิรูปการศึกษา / Frontier Research ต่างมุมมอง</div>
          </div>
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200">
            <div className="font-semibold text-rose-800 mb-1">🔍 Blind Spot</div>
            <div className="text-rose-700">Medical & Health มี coverage ต่ำมากทั้ง social (1 post) และ expert linkage — อาจต้อง amplify ก่อน Public Hearing</div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============ MAIN ============
export default function App() {
  const [activeTab, setActiveTab] = useState("Overview");

  return (
    <div className="min-h-screen" style={{ background: "linear-gradient(135deg, #f0f4ff 0%, #faf5ff 50%, #f0fdf4 100%)", fontFamily: "'Sarabun', 'Noto Sans Thai', sans-serif" }}>
      {/* Font loaded from index.html */}
      
      <div className="max-w-6xl mx-auto px-4 py-4">
        {/* Header */}
        <div className="mb-4">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white text-lg font-bold shadow-lg">
              ววน
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Social Listening × SRI Plan Linkage Analysis</h1>
              <p className="text-xs text-gray-500">แผนด้าน ววน. 2571-2575 — Expert & Social Discourse Mapping</p>
            </div>
          </div>
          <div className="flex gap-1 mt-3 bg-white rounded-xl p-1 border shadow-sm">
            {TABS.map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === tab ? "bg-indigo-600 text-white shadow-md" : "text-gray-500 hover:text-gray-800 hover:bg-gray-100"}`}>
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="min-h-96">
          {activeTab === "Overview" && <OverviewTab />}
          {activeTab === "Social × SRI" && <SocialSriTab />}
          {activeTab === "Expert × SRI" && <ExpertSriTab />}
          {activeTab === "Gap Analysis" && <GapTab />}
          {activeTab === "Network" && <NetworkTab />}
        </div>

        {/* Footer */}
        <div className="mt-4 text-center text-xs text-gray-400">
          Data: combine_table.xlsx (X/Twitter Social Listening) + all_segment_1_2_3.xlsx (Expert Consultation, แผน 14) | Analysis: NLP Entity-Topic-Pillar Linkage Framework
        </div>
      </div>
    </div>
  );
}
