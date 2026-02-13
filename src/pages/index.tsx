import Image from "next/image";
import { Geist, Geist_Mono } from "next/font/google";
import Wrapper from "@/components/layout/wrapper";
import ParseTranscript from "./home/parseTranscript";
import RoleSelector from "./home/roleSelector";
import { useState } from "react";
import { Turn } from "@/utils/parseTranscript";
import ConversationPractice from "./home/conversationPractice";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const Home = () => {

  const [turns, setTurns] = useState<Turn[]>([]);
  const [speakers, setSpeakers] = useState<string[]>([]);
  const [userRole, setUserRole] = useState<string>("");

  return (
    <Wrapper>
      <div className="grid grid-cols-1 gap-4">
        <ParseTranscript onParsed={(parsed, s) => { setTurns(parsed); setSpeakers(s); setUserRole(s[0] ?? ""); }} />

        <RoleSelector speakers={speakers} selected={userRole} onSelect={setUserRole} />

        {turns.length > 0 && userRole && (
          <ConversationPractice turns={turns} userRole={userRole} />
        )}
      </div>
    </Wrapper>
  );
}
export default Home;