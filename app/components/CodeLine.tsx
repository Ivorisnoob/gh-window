import CopyButton from "./CopyButton";

export default function CodeLine({ code }: { code: string }) {
  return (
    <div className="code">
      <pre tabIndex={0}>
        <code>{code}</code>
      </pre>
      <CopyButton text={code} />
    </div>
  );
}
