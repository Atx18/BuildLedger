import React from "react";
import { ApplicationKitAPI } from "@/types/ApplicationKit";
import JsBarcode from "jsbarcode";
import { useEffect, useRef } from "react";

const titleCapitalize = (str: string) => {
  return str.replaceAll("_", " ")
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
} 

const valueBox = (
  value: unknown,
  valueType: string = "text",
  valueOptions: string[] = [],
  widthPerChar = 20,
  height = 20
) => {
  const str =
    value !== undefined && value !== null && value !== ""
      ? String(value).trim()
      : Array(50).fill(" ").join("");

  if (valueType === "radio" || valueType === "select" || valueType === "checkbox") {
    return (
      <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", rowGap: "4px" }}>
        {valueOptions.map((option, index) => (
          <label key={index} style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px"}}>
            <input
              type="checkbox"
              checked={String(value) === option}
              readOnly
              style={{ 
                marginRight: "4px", 
                pointerEvents: "none",
                cursor: "default"
              }}
              tabIndex={-1}
              onClick={e => e.stopPropagation()}
            />
            {option}
          </label>
        ))}
      </div>
    );
  }

  return (
    <span style={{ width: "100%", overflow: "hidden", display: "flex", flexWrap: "wrap" }}>
      {str.split("").map((char, index) => (
        <span
          key={index}
          style={{
            width: widthPerChar,
            height,
            borderTop: "1px solid #000000",
            borderBottom: "1px solid #000000",
            borderRight: "1px solid #000000",
            borderLeft: "1px solid #000000",
            display: "inline-flex",
            justifyContent: "center",
            alignItems: "center",
            fontSize: 12,
            boxSizing: "border-box",
            backgroundColor: "#ffffff",
            color: "#000000",
          }}
        >
          {char}
        </span>
      ))}
    </span>
  );
};


type RowProps = {
  label1: string;
  value1: unknown;
  value1Type?: 'text' | 'email' | 'password' | 'number' | 'select' | 'radio' | 'checkbox' | 'file';
  value1Options?: string[]
  label2?: string;
  value2?: unknown;
};
const Row = ({ label1, value1, value1Type='text', value1Options=[], label2, value2 }: RowProps) => (
  <div
    style={{
      display: "flex",
      gap: 24,
      marginBottom: 12,
      justifyContent: "space-between",
      alignItems: "center",
      fontSize: "12px"
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
      <strong style={{ whiteSpace: "nowrap" }}>{label1}:</strong>
      {valueBox(value1, value1Type, value1Options)}
    </div>
    {label2 && (
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <strong>{label2}:</strong>
        {valueBox(value2)}
      </div>
    )}
  </div>
);
export default function ApplicationFormPrintLayout({
  application,
}: {
  application: ApplicationKitAPI;
}) {
  console.log("Rendering application", application);
  const barcodeRef = useRef<SVGSVGElement>(null);
  const barcodeData = [
    application?.applicationId ? application?.applicationId : application?._id,
    // application?.projectId?.name,
    // application?.phaseId?.name,
    // application?.unitId?.unitId,
  ].join("|");
  useEffect(() => {
    if (barcodeRef.current) {
      JsBarcode(barcodeRef.current, barcodeData, {
        format: "CODE128",
        lineColor: "#000",
        width: 2,
        height: 50,
        displayValue: false,
      });
    }
  }, [application, barcodeData]);
  return (
    <div
      style={{
        fontFamily: "Arial, sans-serif",
        background: "#ffffff",
        color: "#222222",
        width: "800px",
        margin: "0 auto",
        padding: "32px",
        border: "1px solid #cccccc",
        pageBreakAfter: "always",
        overflow: "hidden",
      }}
    >
      <h2 style={{ textAlign: "center", marginBottom: 24 }}>
        APPLICATION FORM FOR PROJECT{" "}
        {application.projectId?.name?.toUpperCase()}
      </h2>
      <p style={{ fontSize: 13, marginBottom: 24 }}>
        Please process my/our application for the relevant facility and
        associate my/our accounts as per the details provided below.
      </p>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 2,
          marginBottom: 12,
          textAlign: "center",
          width: "100%"
        }}
      >
        <div style={{ fontSize: "12px", width: "50%" }}>
          <strong>Application No.:</strong>{" "}
          {application.applicationId || application._id}
        </div>
        {/* Barcode */}
        <div style={{ textAlign: "center", marginTop: 12, width: "50%", display: "flex", flexDirection: "column", alignItems: "center", objectFit: "contain" }}>
          <svg
            ref={barcodeRef}
            style={{ background: "#fff", padding: 4, height: 12 }}
            viewBox="0 0 100 25"
          />
          <div style={{ fontSize: 10, marginTop: 4, color: "#333" }}>
            Scan Barcode
          </div>
        </div>
      </div>
      {application.formData?.map((section, i) => {
        return (
          <div style={{ marginTop: 32 }} key={i}>
            <h3
              style={{
                textAlign: "center",
                marginBottom: 24,
                textDecoration: "underline",
              }}
            >
              {titleCapitalize(section.sectionName)}
            </h3>
            {section.formId && typeof section.formId === 'object' && 'fields' in section.formId ? 
              section.formId.fields.map((field: { name: string; label: string; type: string; options?: string[] }, j: number) => {
                const value = application.formData?.[i]?.data?.[field.name];
                return (
                  <Row
                    key={j}
                    label1={field.label}
                    value1={value}
                    value1Type={field.type as 'text' | 'email' | 'password' | 'number' | 'select' | 'radio' | 'checkbox' | 'file'}
                    value1Options={field?.options}
                  />
                )
              }) : 
              <div key="no-fields" style={{ padding: "8px", fontSize: "12px", color: "#666" }}>
                No form fields available
              </div>
            }
          </div>
        );
      })}
    </div>
  );
}
