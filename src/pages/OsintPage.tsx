/**
 * OsintPage — one screen, one job: look something up.
 *
 * Every element here either runs a lookup, switches which lookup runs, or
 * points at a tool we do not run ourselves. The old dashboard (hero badge,
 * gradient headline, investigation panel that could never render, playbook
 * loader that nothing read, decorative status rows) has been removed.
 */
import { useState } from "react";
import { ExternalLink } from "lucide-react";
import IpGeolocationTool from "@/components/IpGeolocationTool";
import CryptoEncoder from "@/components/CryptoEncoder";
import WhoIsTool from "@/components/WhoIsTool";
import DnsLookupTool from "@/components/DnsLookupTool";
import PortScanTool from "@/components/PortScanTool";
import HttpHeaderTool from "@/components/HttpHeaderTool";
import PasswordCheckTool from "@/components/PasswordCheckTool";
import CertTransparencyTool from "@/components/CertTransparencyTool";
import RobotsSitemapTool from "@/components/RobotsSitemapTool";
import ReverseDnsTool from "@/components/ReverseDnsTool";
import EmailHeaderTool from "@/components/EmailHeaderTool";
import SEOManager from "@/components/SEOManager";
const TOOL_MODES = [
  { id: "dns", label: "DNS Lookup" },
  { id: "whois", label: "WHOIS" },
  { id: "geoip", label: "IP Geolocation" },
  { id: "portscan", label: "Port Scan" },
  { id: "headers", label: "Headers" },
  { id: "crypto", label: "Crypto Codec" },
  { id: "password", label: "Password Check" },
  { id: "certs", label: "Certificate History" },
  { id: "robots", label: "Robots and Sitemap" },
  { id: "revdns", label: "Reverse DNS" },
  { id: "emailheaders", label: "Email Headers" },
] as const;
type ToolMode = (typeof TOOL_MODES)[number]["id"];
// Tools we link to but do not run. Shown under one heading so nobody mistakes
// them for ours.
const EXTERNAL_TOOLS = [
  { name: "Shodan", url: "https://www.shodan.io/" },
  { name: "Censys", url: "https://search.censys.io/" },
  { name: "GreyNoise", url: "https://viz.greynoise.io/" },
  { name: "Have I Been Pwned", url: "https://haveibeenpwned.com/" },
  { name: "DeHashed", url: "https://dehashed.com/" },
  { name: "SecurityTrails", url: "https://securitytrails.com/" },
  { name: "DNSDumpster", url: "https://dnsdumpster.com/" },
  { name: "BGP.HE.NET", url: "https://bgp.he.net/" },
  { name: "Subdomains", url: "https://subdomains.whoisxmlapi.com/" },
];
const OsintPage = () => {
  const [toolMode, setToolMode] = useState<ToolMode>("dns");
  return (
    <div className="page-shell">
      <SEOManager
        title="OSINT tools | ZeroDay Guardian"
        description="Look up a domain, an IP address, a certificate history, robots.txt or the headers of an email against live sources: DNS, WHOIS, RDAP, geolocation, certificate transparency and a port check."
        path="/osint"
        keywords="OSINT tools, dns lookup, whois, rdap, ip geolocation, port scan, http headers, password check, certificate transparency, crt.sh, robots.txt, sitemap, reverse dns, email header analysis"
      />
      <section className="mx-auto max-w-5xl px-4 py-8">
        <h1 className="text-2xl font-bold tracking-tight text-white md:text-3xl">OSINT tools</h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-300">
          Look up a domain, an IP address, a certificate history or a password. Every result
          comes from a live source: DNS, the domain registry, the public certificate logs, or
          the provider named in the panel.
        </p>
        <div className="mt-6 flex flex-wrap gap-1.5" role="tablist" aria-label="OSINT tools">
          {TOOL_MODES.map((mode) => (
            <button
              key={mode.id}
              type="button"
              role="tab"
              aria-selected={toolMode === mode.id}
              onClick={() => setToolMode(mode.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                toolMode === mode.id
                  ? "bg-slate-800 text-white ring-1 ring-slate-600"
                  : "text-slate-400 hover:bg-slate-900 hover:text-slate-200"
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>
        <div className="mt-4">
          {toolMode === "dns" ? (
            <DnsLookupTool />
          ) : toolMode === "whois" ? (
            <WhoIsTool />
          ) : toolMode === "geoip" ? (
            <IpGeolocationTool />
          ) : toolMode === "portscan" ? (
            <PortScanTool />
          ) : toolMode === "headers" ? (
            <HttpHeaderTool />
          ) : toolMode === "crypto" ? (
            <CryptoEncoder />
          ) : toolMode === "password" ? (
            <PasswordCheckTool />
          ) : toolMode === "certs" ? (
            <CertTransparencyTool />
          ) : toolMode === "robots" ? (
            <RobotsSitemapTool />
          ) : toolMode === "revdns" ? (
            <ReverseDnsTool />
          ) : (
            <EmailHeaderTool />
          )}
        </div>
        <div className="mt-10 border-t border-slate-800 pt-6">
          <h2 className="text-sm font-semibold text-white">Tools we do not run</h2>
          <p className="mt-1 text-xs text-slate-400">
            These open another site in a new tab. We do not control what they do with what you enter.
          </p>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
            {EXTERNAL_TOOLS.map((tool) => (
              <li key={tool.name}>
                <a
                  href={tool.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm text-slate-300 hover:text-cyan-300"
                >
                  {tool.name}
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-8 text-xs text-slate-500">
          Use these tools only on systems you own or are authorized to test.
        </p>
      </section>
    </div>
  );
};
export default OsintPage;
