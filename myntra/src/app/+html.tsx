import {
  ScrollViewStyleReset,
  useServerDocumentContext,
} from "expo-router/html";
import React, { type PropsWithChildren } from "react";

export default function RootHtml({ children }: PropsWithChildren) {
  const { htmlAttributes, bodyAttributes, headNodes, bodyNodes } =
    useServerDocumentContext();

  return (
    <html lang="en" {...htmlAttributes}>
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, shrink-to-fit=no"
        />
        <title>MYNTRA</title>
        <ScrollViewStyleReset />
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        <div
          id="app-boot-splash"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            backgroundColor: "#ffffff",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "system-ui, -apple-system, sans-serif",
          }}
        >
          <img
            src="/myntra-logo.png"
            alt="MYNTRA"
            style={{
              width: 160,
              height: 105,
              objectFit: "contain",
            }}
          />
          <div
            style={{
              marginTop: 14,
              fontSize: 30,
              fontWeight: 700,
              letterSpacing: 4,
              color: "#3e3e3e",
            }}
          >
            MYNTRA
          </div>
        </div>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}
