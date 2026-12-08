import { useCallback, useEffect, useRef, useState } from "react";
import { RefreshCw, ShieldCheck } from "lucide-react";

const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

const generateCode = (len = 6) => {
  let out = "";
  for (let i = 0; i < len; i += 1) {
    out += CHARS[Math.floor(Math.random() * CHARS.length)];
  }
  return out;
};

const CaptchaBox = ({ onVerifyChange }) => {
  const canvasRef = useRef(null);
  const [challenge, setChallenge] = useState(() => generateCode());
  const [input, setInput] = useState("");

  const drawCaptcha = useCallback((code) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width, height } = canvas;
    ctx.clearRect(0, 0, width, height);

    ctx.fillStyle = "#F5F3EC";
    ctx.fillRect(0, 0, width, height);

    // Subtle noise lines in Matcha / Sage tones
    for (let i = 0; i < 6; i += 1) {
      ctx.strokeStyle = i % 2 === 0 ? "rgba(59,89,63,0.22)" : "rgba(217,93,57,0.22)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(Math.random() * width, Math.random() * height);
      ctx.lineTo(Math.random() * width, Math.random() * height);
      ctx.stroke();
    }

    for (let i = 0; i < 24; i += 1) {
      ctx.fillStyle = "rgba(59,89,63,0.18)";
      ctx.beginPath();
      ctx.arc(Math.random() * width, Math.random() * height, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }

    const step = width / (code.length + 1);
    for (let i = 0; i < code.length; i += 1) {
      ctx.save();
      const x = step * (i + 1);
      const y = height / 2 + (Math.random() * 6 - 3);
      const angle = (Math.random() - 0.5) * 0.34;
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.font = "bold 20px 'Plus Jakarta Sans', monospace";
      ctx.fillStyle = i % 2 === 0 ? "#2E4731" : "#3B593F";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(code[i], 0, 0);
      ctx.restore();
    }
  }, []);

  useEffect(() => {
    drawCaptcha(challenge);
  }, [challenge, drawCaptcha]);

  const handleRefresh = () => {
    const next = generateCode();
    setChallenge(next);
    setInput("");
    onVerifyChange?.(false);
  };

  const handleChange = (e) => {
    const val = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
    setInput(val);
    onVerifyChange?.(val.length === challenge.length && val === challenge);
  };

  const isMatched = input.length > 0 && input === challenge;
  const hasMismatch = input.length === challenge.length && input !== challenge;

  return (
    <div className="rounded-xl border border-warm-stone bg-oat/50 p-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-moss">
          <ShieldCheck className="w-3.5 h-3.5 text-matcha" />
          Human Verification
        </span>
        {isMatched && (
          <span className="text-[11px] font-semibold text-matcha bg-pale-sage px-2 py-0.5 rounded-full">
            Verified
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <canvas
          ref={canvasRef}
          width={168}
          height={44}
          className="rounded-lg border border-warm-stone bg-oat shrink-0 select-none"
        />
        <button
          type="button"
          onClick={handleRefresh}
          title="Refresh CAPTCHA"
          aria-label="Refresh CAPTCHA"
          className="h-11 w-10 rounded-lg border border-warm-stone bg-warm-white text-moss hover:bg-pale-sage hover:text-matcha flex items-center justify-center transition-colors shrink-0 cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
        <input
          type="text"
          value={input}
          onChange={handleChange}
          maxLength={challenge.length}
          placeholder="Enter code"
          autoComplete="off"
          className={`w-full min-w-0 h-11 rounded-lg border bg-warm-white px-3 text-sm font-semibold tracking-widest uppercase text-moss outline-none transition ${
            hasMismatch
              ? "border-persimmon focus:ring-2 focus:ring-persimmon/20"
              : isMatched
                ? "border-matcha bg-pale-sage/20"
                : "border-warm-stone focus:border-matcha focus:ring-4 focus:ring-matcha/16"
          }`}
        />
      </div>

      {hasMismatch && (
        <p className="text-[11px] text-persimmon font-medium">
          Code does not match — please re-enter or refresh.
        </p>
      )}
    </div>
  );
};

export default CaptchaBox;
