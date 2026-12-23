import { useState } from "react";

import { Eye, EyeOff, LockKeyhole } from "lucide-react";

import Input from "../ui/Input";

export default function PasswordInput(props) {
  const [visible, setVisible] = useState(false);

  return (
    <Input
      {...props}
      icon={LockKeyhole}
      type={visible ? "text" : "password"}
      rightElement={
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="
            rounded-md p-1 text-slate-400
            hover:text-slate-700
          "
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      }
    />
  );
}
