"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { isUsername } from "@/lib/username";

interface Props {
  defaultValue?: string;
  action?: string;
  /** Page to open. The username is added to the end. */
  path?: string;
}

/** A browser's address bar with the username left to fill in. */
export default function AddressForm({
  defaultValue = "",
  action = "Draw my city",
  path = "/",
}: Props) {
  const router = useRouter();
  const [problem, setProblem] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const typed = String(new FormData(event.currentTarget).get("username") ?? "");
    // People paste their whole profile link, or the name with an @.
    const username = typed
      .trim()
      .replace(/^(?:https?:\/\/)?(?:www\.)?github\.com\//i, "")
      .replace(/^@/, "")
      .replace(/[/?#].*$/, "");

    if (!isUsername(username)) {
      setProblem("That doesn't look like a GitHub username. They have letters, numbers and hyphens.");
      return;
    }
    setProblem("");
    router.push(`${path}${encodeURIComponent(username)}`);
  }

  return (
    <form className="address-form" onSubmit={handleSubmit}>
      <div className="address">
        <label className="address-field">
          <span className="address-site">github.com/</span>
          <input
            name="username"
            aria-label="GitHub username"
            aria-describedby={problem ? "address-problem" : undefined}
            aria-invalid={problem ? true : undefined}
            placeholder="username"
            defaultValue={defaultValue}
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            required
          />
        </label>
        <button type="submit">{action}</button>
      </div>
      {problem && (
        <p className="address-problem" id="address-problem" role="alert">
          {problem}
        </p>
      )}
    </form>
  );
}
