import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  Heart, 
  User, 
  Settings, 
  ChevronRight, 
  ChevronLeft, 
  Loader2, 
  Sparkles, 
  CheckCircle2, 
  GraduationCap,
  RefreshCcw,
  ArrowRight
} from 'lucide-react';
import Markdown from 'react-markdown';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { StudentProfile, Step } from './types';
import { analyzeStudentProfile } from './services/geminiService';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const initialProfile: StudentProfile = {
  academic: { grades: '', examGroup: '', awards: '', strengths: '' },
  interests: { hobbies: '', extracurriculars: '', favoriteSubjects: '', spareTime: '' },
  personality: { traits: '', careerValues: [] },
  practical: { finance: '', location: '', familyOrientation: '', health: '' }
};

const careerValuesOptions = [
  'Thu nhập cao',
  'Sự ổn định, an toàn',
  'Được giúp đỡ người khác',
  'Được sáng tạo, thể hiện bản thân',
  'Được đi nhiều nơi, gặp nhiều người'
];

export default function App() {
  const [currentStep, setCurrentStep] = useState<Step>(Step.INPUT);
  const [inputSubStep, setInputSubStep] = useState(0);
  const [profile, setProfile] = useState<StudentProfile>(initialProfile);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = (section: keyof StudentProfile, field: string, value: any) => {
    setProfile(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handleValueToggle = (value: string) => {
    const currentValues = profile.personality.careerValues;
    if (currentValues.includes(value)) {
      handleInputChange('personality', 'careerValues', currentValues.filter(v => v !== value));
    } else {
      handleInputChange('personality', 'careerValues', [...currentValues, value]);
    }
  };

  const startAnalysis = async () => {
    setIsAnalyzing(true);
    setError(null);
    setCurrentStep(Step.ANALYSIS);
    try {
      const result = await analyzeStudentProfile(profile);
      setAnalysisResult(result || "Không có kết quả.");
      setCurrentStep(Step.RESULTS);
    } catch (err: any) {
      setError(err.message);
      setCurrentStep(Step.INPUT);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const reset = () => {
    setProfile(initialProfile);
    setAnalysisResult(null);
    setCurrentStep(Step.INPUT);
    setInputSubStep(0);
  };

  const steps = [
    { id: 1, name: 'Nhập thông tin', icon: BookOpen },
    { id: 2, name: 'Phân tích AI', icon: Sparkles },
    { id: 3, name: 'Kết quả', icon: GraduationCap },
    { id: 4, name: 'Điều chỉnh', icon: RefreshCcw },
  ];

  return (
    <div className="min-h-screen bg-[#F5F5F0] text-[#1A1A1A] font-sans selection:bg-[#5A5A40] selection:text-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-[#1A1A1A]/10">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#5A5A40] rounded-lg flex items-center justify-center text-white">
              <GraduationCap size={20} />
            </div>
            <h1 className="text-xl font-semibold tracking-tight">AI University Orientation</h1>
          </div>
          
          {/* Step Indicator */}
          <nav className="hidden md:flex items-center gap-8">
            {steps.map((s) => (
              <div 
                key={s.id}
                className={cn(
                  "flex items-center gap-2 text-sm font-medium transition-colors",
                  currentStep >= s.id ? "text-[#5A5A40]" : "text-[#1A1A1A]/40"
                )}
              >
                <s.icon size={16} />
                <span>{s.name}</span>
                {s.id < 4 && <ChevronRight size={14} className="text-[#1A1A1A]/20" />}
              </div>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12">
        <AnimatePresence mode="wait">
          {currentStep === Step.INPUT && (
            <motion.div
              key="input-step"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="text-center space-y-4 mb-12">
                <h2 className="text-4xl font-serif italic text-[#5A5A40]">Bắt đầu hành trình của bạn</h2>
                <p className="text-[#1A1A1A]/60 max-w-xl mx-auto">
                  Cung cấp thông tin chi tiết để AI có thể xây dựng bức chân dung đa chiều và đưa ra gợi ý phù hợp nhất.
                </p>
              </div>

              {/* Sub-steps for Input */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                {[
                  { icon: BookOpen, label: 'Năng lực', section: 'academic' },
                  { icon: Heart, label: 'Sở thích', section: 'interests' },
                  { icon: User, label: 'Tính cách', section: 'personality' },
                  { icon: Settings, label: 'Thực tế', section: 'practical' }
                ].map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => setInputSubStep(idx)}
                    className={cn(
                      "flex items-center gap-3 p-4 rounded-2xl border transition-all duration-300",
                      inputSubStep === idx 
                        ? "bg-white border-[#5A5A40] shadow-lg shadow-[#5A5A40]/5 translate-y-[-2px]" 
                        : "bg-white/50 border-transparent hover:bg-white hover:border-[#1A1A1A]/10"
                    )}
                  >
                    <div className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center transition-colors",
                      inputSubStep === idx ? "bg-[#5A5A40] text-white" : "bg-[#1A1A1A]/5 text-[#1A1A1A]/40"
                    )}>
                      <item.icon size={20} />
                    </div>
                    <span className={cn(
                      "font-medium",
                      inputSubStep === idx ? "text-[#1A1A1A]" : "text-[#1A1A1A]/40"
                    )}>{item.label}</span>
                  </button>
                ))}
              </div>

              <div className="bg-white rounded-[32px] p-8 md:p-12 shadow-sm border border-[#1A1A1A]/5">
                <AnimatePresence mode="wait">
                  {inputSubStep === 0 && (
                    <motion.div
                      key="sub-academic"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-6"
                    >
                      <h3 className="text-2xl font-serif italic text-[#5A5A40] mb-6">Nhóm 1: Năng lực học tập</h3>
                      <div className="space-y-4">
                        <label className="block">
                          <span className="text-sm font-medium text-[#1A1A1A]/60 uppercase tracking-wider">Điểm số & Môn thế mạnh</span>
                          <textarea
                            value={profile.academic.grades}
                            onChange={(e) => handleInputChange('academic', 'grades', e.target.value)}
                            placeholder="Ví dụ: Toán 9.0, Lý 8.5, Anh 9.2..."
                            className="mt-2 w-full p-4 rounded-xl bg-[#F5F5F0] border-transparent focus:bg-white focus:border-[#5A5A40] focus:ring-0 transition-all min-h-[100px]"
                          />
                        </label>
                        <label className="block">
                          <span className="text-sm font-medium text-[#1A1A1A]/60 uppercase tracking-wider">Khối thi dự kiến</span>
                          <input
                            type="text"
                            value={profile.academic.examGroup}
                            onChange={(e) => handleInputChange('academic', 'examGroup', e.target.value)}
                            placeholder="Ví dụ: A01, D01..."
                            className="mt-2 w-full p-4 rounded-xl bg-[#F5F5F0] border-transparent focus:bg-white focus:border-[#5A5A40] focus:ring-0 transition-all"
                          />
                        </label>
                        <label className="block">
                          <span className="text-sm font-medium text-[#1A1A1A]/60 uppercase tracking-wider">Chứng chỉ & Giải thưởng</span>
                          <input
                            type="text"
                            value={profile.academic.awards}
                            onChange={(e) => handleInputChange('academic', 'awards', e.target.value)}
                            placeholder="Ví dụ: IELTS 7.5, Giải Nhì HSG Tỉnh..."
                            className="mt-2 w-full p-4 rounded-xl bg-[#F5F5F0] border-transparent focus:bg-white focus:border-[#5A5A40] focus:ring-0 transition-all"
                          />
                        </label>
                      </div>
                    </motion.div>
                  )}

                  {inputSubStep === 1 && (
                    <motion.div
                      key="sub-interests"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-6"
                    >
                      <h3 className="text-2xl font-serif italic text-[#5A5A40] mb-6">Nhóm 2: Sở thích & Đam mê</h3>
                      <div className="space-y-4">
                        <label className="block">
                          <span className="text-sm font-medium text-[#1A1A1A]/60 uppercase tracking-wider">Sở thích cá nhân</span>
                          <textarea
                            value={profile.interests.hobbies}
                            onChange={(e) => handleInputChange('interests', 'hobbies', e.target.value)}
                            placeholder="Ví dụ: Đọc sách, chơi game, vẽ vời..."
                            className="mt-2 w-full p-4 rounded-xl bg-[#F5F5F0] border-transparent focus:bg-white focus:border-[#5A5A40] focus:ring-0 transition-all min-h-[100px]"
                          />
                        </label>
                        <label className="block">
                          <span className="text-sm font-medium text-[#1A1A1A]/60 uppercase tracking-wider">Hoạt động ngoại khóa</span>
                          <input
                            type="text"
                            value={profile.interests.extracurriculars}
                            onChange={(e) => handleInputChange('interests', 'extracurriculars', e.target.value)}
                            placeholder="Ví dụ: CLB Tranh biện, Tình nguyện..."
                            className="mt-2 w-full p-4 rounded-xl bg-[#F5F5F0] border-transparent focus:bg-white focus:border-[#5A5A40] focus:ring-0 transition-all"
                          />
                        </label>
                      </div>
                    </motion.div>
                  )}

                  {inputSubStep === 2 && (
                    <motion.div
                      key="sub-personality"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-6"
                    >
                      <h3 className="text-2xl font-serif italic text-[#5A5A40] mb-6">Nhóm 3: Tính cách & Giá trị</h3>
                      <div className="space-y-6">
                        <label className="block">
                          <span className="text-sm font-medium text-[#1A1A1A]/60 uppercase tracking-wider">Tính cách nổi bật</span>
                          <textarea
                            value={profile.personality.traits}
                            onChange={(e) => handleInputChange('personality', 'traits', e.target.value)}
                            placeholder="Ví dụ: Hướng nội, tỉ mỉ, thích làm việc độc lập..."
                            className="mt-2 w-full p-4 rounded-xl bg-[#F5F5F0] border-transparent focus:bg-white focus:border-[#5A5A40] focus:ring-0 transition-all min-h-[100px]"
                          />
                        </label>
                        <div>
                          <span className="text-sm font-medium text-[#1A1A1A]/60 uppercase tracking-wider">Giá trị nghề nghiệp quan trọng</span>
                          <div className="mt-4 flex flex-wrap gap-3">
                            {careerValuesOptions.map((option) => (
                              <button
                                key={option}
                                onClick={() => handleValueToggle(option)}
                                className={cn(
                                  "px-4 py-2 rounded-full border text-sm transition-all",
                                  profile.personality.careerValues.includes(option)
                                    ? "bg-[#5A5A40] border-[#5A5A40] text-white"
                                    : "bg-transparent border-[#1A1A1A]/10 text-[#1A1A1A]/60 hover:border-[#5A5A40]/40"
                                )}
                              >
                                {option}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {inputSubStep === 3 && (
                    <motion.div
                      key="sub-practical"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-6"
                    >
                      <h3 className="text-2xl font-serif italic text-[#5A5A40] mb-6">Nhóm 4: Điều kiện thực tế</h3>
                      <div className="space-y-4">
                        <label className="block">
                          <span className="text-sm font-medium text-[#1A1A1A]/60 uppercase tracking-wider">Tài chính gia đình</span>
                          <input
                            type="text"
                            value={profile.practical.finance}
                            onChange={(e) => handleInputChange('practical', 'finance', e.target.value)}
                            placeholder="Ví dụ: Dưới 30 triệu/năm, có thể du học..."
                            className="mt-2 w-full p-4 rounded-xl bg-[#F5F5F0] border-transparent focus:bg-white focus:border-[#5A5A40] focus:ring-0 transition-all"
                          />
                        </label>
                        <label className="block">
                          <span className="text-sm font-medium text-[#1A1A1A]/60 uppercase tracking-wider">Địa điểm mong muốn</span>
                          <input
                            type="text"
                            value={profile.practical.location}
                            onChange={(e) => handleInputChange('practical', 'location', e.target.value)}
                            placeholder="Ví dụ: TP.HCM, Hà Nội, Đà Nẵng..."
                            className="mt-2 w-full p-4 rounded-xl bg-[#F5F5F0] border-transparent focus:bg-white focus:border-[#5A5A40] focus:ring-0 transition-all"
                          />
                        </label>
                        <label className="block">
                          <span className="text-sm font-medium text-[#1A1A1A]/60 uppercase tracking-wider">Định hướng gia đình</span>
                          <input
                            type="text"
                            value={profile.practical.familyOrientation}
                            onChange={(e) => handleInputChange('practical', 'familyOrientation', e.target.value)}
                            placeholder="Ví dụ: Bố mẹ muốn học ngành Y..."
                            className="mt-2 w-full p-4 rounded-xl bg-[#F5F5F0] border-transparent focus:bg-white focus:border-[#5A5A40] focus:ring-0 transition-all"
                          />
                        </label>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="mt-12 flex items-center justify-between">
                  <button
                    onClick={() => setInputSubStep(prev => Math.max(0, prev - 1))}
                    disabled={inputSubStep === 0}
                    className="flex items-center gap-2 text-[#1A1A1A]/40 hover:text-[#1A1A1A] disabled:opacity-0 transition-all"
                  >
                    <ChevronLeft size={20} />
                    <span>Quay lại</span>
                  </button>

                  {inputSubStep < 3 ? (
                    <button
                      onClick={() => setInputSubStep(prev => prev + 1)}
                      className="bg-[#5A5A40] text-white px-8 py-3 rounded-full flex items-center gap-2 hover:bg-[#4A4A30] transition-all shadow-lg shadow-[#5A5A40]/20"
                    >
                      <span>Tiếp theo</span>
                      <ChevronRight size={20} />
                    </button>
                  ) : (
                    <button
                      onClick={startAnalysis}
                      className="bg-[#5A5A40] text-white px-8 py-3 rounded-full flex items-center gap-2 hover:bg-[#4A4A30] transition-all shadow-lg shadow-[#5A5A40]/20"
                    >
                      <span>Phân tích ngay</span>
                      <Sparkles size={20} />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {currentStep === Step.ANALYSIS && (
            <motion.div
              key="analysis-step"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-8"
            >
              <div className="relative">
                <div className="absolute inset-0 bg-[#5A5A40]/20 blur-3xl rounded-full scale-150 animate-pulse" />
                <Loader2 size={64} className="text-[#5A5A40] animate-spin relative z-10" />
              </div>
              <div className="space-y-2">
                <h2 className="text-3xl font-serif italic text-[#5A5A40]">Đang xử lý dữ liệu...</h2>
                <p className="text-[#1A1A1A]/60 max-w-md">
                  AI đang phân tích ma trận năng lực, sở thích và đối chiếu với các ngành nghề phù hợp nhất cho bạn.
                </p>
              </div>
              <div className="flex flex-col gap-3 text-sm text-[#1A1A1A]/40">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-[#5A5A40]" />
                  <span>Phân tích ma trận Năng lực - Sở thích</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-[#5A5A40]" />
                  <span>Đối chiếu Tính cách - Ngành nghề</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-[#5A5A40]/20 border-t-[#5A5A40] rounded-full animate-spin" />
                  <span>Lọc theo ràng buộc thực tế</span>
                </div>
              </div>
            </motion.div>
          )}

          {currentStep === Step.RESULTS && analysisResult && (
            <motion.div
              key="results-step"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="flex items-center justify-between mb-8">
                <div className="space-y-1">
                  <h2 className="text-4xl font-serif italic text-[#5A5A40]">Báo cáo định hướng</h2>
                  <p className="text-[#1A1A1A]/60">Dựa trên bức chân dung đa chiều của bạn</p>
                </div>
                <button
                  onClick={() => setCurrentStep(Step.INPUT)}
                  className="flex items-center gap-2 text-sm font-medium text-[#5A5A40] hover:underline"
                >
                  <RefreshCcw size={16} />
                  <span>Điều chỉnh thông tin</span>
                </button>
              </div>

              <div className="bg-white rounded-[32px] p-8 md:p-12 shadow-sm border border-[#1A1A1A]/5 prose prose-stone max-w-none prose-headings:font-serif prose-headings:italic prose-headings:text-[#5A5A40] prose-a:text-[#5A5A40] prose-strong:text-[#1A1A1A]">
                <Markdown>{analysisResult}</Markdown>
              </div>

              <div className="flex flex-col md:flex-row gap-4 items-center justify-center mt-12">
                <button
                  onClick={reset}
                  className="w-full md:w-auto px-8 py-4 rounded-full border border-[#1A1A1A]/10 text-[#1A1A1A]/60 hover:bg-white transition-all flex items-center justify-center gap-2"
                >
                  <RefreshCcw size={20} />
                  <span>Làm mới hoàn toàn</span>
                </button>
                <button
                  onClick={() => window.print()}
                  className="w-full md:w-auto px-8 py-4 rounded-full bg-[#5A5A40] text-white hover:bg-[#4A4A30] transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#5A5A40]/20"
                >
                  <span>Lưu báo cáo (PDF)</span>
                  <ArrowRight size={20} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {error && (
          <div className="mt-8 p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-center text-sm">
            {error}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-24 border-t border-[#1A1A1A]/5 py-12 px-6">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-2 opacity-40">
            <GraduationCap size={20} />
            <span className="text-sm font-medium">AI University Orientation © 2026</span>
          </div>
          <div className="flex gap-8 text-sm text-[#1A1A1A]/40">
            <a href="#" className="hover:text-[#5A5A40] transition-colors">Hướng dẫn</a>
            <a href="#" className="hover:text-[#5A5A40] transition-colors">Về chúng tôi</a>
            <a href="#" className="hover:text-[#5A5A40] transition-colors">Bảo mật</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
