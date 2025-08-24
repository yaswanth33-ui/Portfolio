import { personal } from '../../config/personal';
import { ResumeViewer } from '../../components/resume/ResumeViewer';

export const metadata = {
  title: `${personal.name} | Resume`,
  description: `Resume / CV of ${personal.name}`
};

export default function ResumePage(){
  return (
    <div className="relative py-20">
      <div className="absolute inset-0 pointer-events-none opacity-[0.20] bg-[radial-gradient(circle_at_20%_25%,#00f5ff22,transparent_60%),radial-gradient(circle_at_80%_75%,#ff3cbf22,transparent_55%)]" />
      <div className="max-w-6xl mx-auto px-6 relative">
        <ResumeViewer />
      </div>
    </div>
  );
}
