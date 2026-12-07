import { QuizForm } from "@/components/quiz-form";
import { SiteFrame } from "@/components/site-frame";
import { publicQuiz } from "@/config/public-quiz";

export default function HomePage() {
  return (
    <SiteFrame>
      <QuizForm quiz={publicQuiz} />
    </SiteFrame>
  );
}
