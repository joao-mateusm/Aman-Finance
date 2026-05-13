import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Welcome } from "./pages/Welcome";
import { Onboarding } from "./pages/Onboarding";
import { Dashboard } from "./pages/Dashboard";
import { RegisterExpense } from "./pages/RegisterExpense";
import { FinnChat } from "./pages/FinnChat";
import { Journey } from "./pages/Journey";
import { Challenges } from "./pages/Challenges";
import { ChallengeHistory } from "./pages/ChallengeHistory";
import { ChallengeDetail } from "./pages/ChallengeDetail";
import { Knowledge } from "./pages/Knowledge";
import { LessonDetail } from "./pages/LessonDetail";
import { NotFound } from "./pages/NotFound";
import { Diagnostic } from "./pages/Diagnostic";
import { Insights } from "./pages/Insights";
import { Profile } from "./pages/Profile";
import { MonthlyReport } from "./pages/MonthlyReport";
import { UploadFatura } from "./pages/UploadFatura";
import { InvoiceResult } from "./pages/InvoiceResult";
import { FinnMascot } from "./components/FinnMascot";
import { ProfileProvider } from "./context/ProfileContext";

function MascotPreview() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="relative w-full max-w-[390px] h-[calc(100dvh-32px)] max-h-[780px] min-h-[600px] flex flex-col bg-card rounded-3xl overflow-hidden border border-border shadow-lg">
        <div className="p-6 flex-1 overflow-y-auto scrollbar-hide flex flex-col items-center gap-8 pb-24">
          <h1 className="text-2xl font-bold text-foreground text-center mt-4">Conheça o Finn</h1>
          <p className="text-muted-foreground text-center text-sm mb-4">
            Seu mentor financeiro gamificado.
          </p>

          <div className="flex flex-col gap-12 items-center w-full">
            <div className="flex flex-col items-center gap-4">
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Happy</h2>
              <FinnMascot expression="happy" size={96} message="Olá! Eu sou o Finn." />
            </div>

            <div className="flex flex-col items-center gap-4">
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Excited</h2>
              <FinnMascot expression="excited" size={96} message="Você bateu a meta! 🎉" />
            </div>

            <div className="flex flex-col items-center gap-4">
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Thinking</h2>
              <FinnMascot expression="thinking" size={96} message="Hmm, vamos recalcular isso..." />
            </div>

            <div className="flex flex-col items-center gap-4">
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Worried</h2>
              <FinnMascot expression="worried" size={96} message="Cuidado com os gastos extras." />
            </div>

            <div className="flex flex-col items-center gap-4">
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Celebrating</h2>
              <FinnMascot expression="celebrating" size={96} message="Incrível! Você poupou!" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ProfileProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Welcome />} />
          <Route path="/onboarding" element={<Onboarding />} />
          <Route path="/diagnostico" element={<Diagnostic />} />
          <Route path="/insights" element={<Insights />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/report/:mes" element={<MonthlyReport />} />
          <Route path="/upload-fatura" element={<UploadFatura />} />
          <Route path="/invoice-result" element={<InvoiceResult />} />
          <Route path="/preview" element={<MascotPreview />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/register-expense" element={<RegisterExpense />} />
          <Route path="/finn-chat" element={<FinnChat />} />
          <Route path="/journey" element={<Journey />} />
          <Route path="/challenges" element={<Challenges />} />
          <Route path="/challenges/history" element={<ChallengeHistory />} />
          <Route path="/challenges/:id" element={<ChallengeDetail />} />
          <Route path="/knowledge" element={<Knowledge />} />
          <Route path="/knowledge/:chapterId" element={<LessonDetail />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    </ProfileProvider>
  );
}
