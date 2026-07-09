import { Loader2 } from "lucide-react";

export default function Loading({ text = "Loading..." }: { text?: string }) {
  return (
    <div className="fixed inset-0 bg-white/30 backdrop-blur-md flex items-center justify-center z-50">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="animate-spin text-green-600" size={32} />
        <p className="text-slate-700 font-medium">{text}</p>
      </div>
    </div>
  );
}
