import { OptionItem } from "groceries";

const Glyph = ({ children }: { children: string }) => (
  <span className="option_image" style={{ fontSize: 32, lineHeight: "40px" }}>
    {children}
  </span>
);

export const ExportData = () => (
  <div className="options_container">
    <OptionItem
      description="Export Data"
      image={<Glyph>📦</Glyph>}
      onClick={() => {}}
      hiddenElement={null}
    />
  </div>
);

export const ImportData = () => (
  <div className="options_container">
    <OptionItem
      description="Import Data"
      image={<Glyph>📥</Glyph>}
      onClick={() => {}}
      hiddenElement={null}
    />
  </div>
);
