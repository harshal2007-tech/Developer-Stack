// License facts for the License Awareness guide and stack checker. Each entry
// was read from the official license text or the licensor's own summary
// (`textUrl`) on `verifiedAt`. General information, not legal advice.

export type LicenseFamily =
  | "permissive"
  | "weak-copyleft"
  | "strong-copyleft"
  | "network-copyleft"
  | "source-available"
  | "model"
  | "content";

export type LicenseInfo = {
  id: string;
  name: string;
  family: LicenseFamily;
  osiApproved: boolean;
  textUrl: string;
  summary: string;
  commercialUse: "allowed" | "allowed-with-conditions" | "restricted" | "not-allowed";
  conditions: string[];
  restrictions: string[];
  networkClause: boolean;
  patentGrant: boolean | null;
  changeDate?: string;
  notes?: string;
  verifiedAt: string;
};

export const LICENSES: LicenseInfo[] = [
  {
    "id": "MIT",
    "name": "MIT License",
    "family": "permissive",
    "osiApproved": true,
    "textUrl": "https://opensource.org/license/mit",
    "summary": "A short permissive license that lets anyone use, copy, modify, merge, publish, distribute, sublicense and sell the software. The only condition is keeping the copyright and permission notice.",
    "commercialUse": "allowed",
    "conditions": [
      "Include the copyright notice and permission notice in all copies or substantial portions of the software"
    ],
    "restrictions": [],
    "networkClause": false,
    "patentGrant": null,
    "verifiedAt": "2026-12-05"
  },
  {
    "id": "Apache-2.0",
    "name": "Apache License 2.0",
    "family": "permissive",
    "osiApproved": true,
    "textUrl": "https://www.apache.org/licenses/LICENSE-2.0",
    "summary": "A permissive license granting broad copyright and patent rights to use, modify and distribute the work. Redistributors must pass on the license, mark changed files and keep attribution and NOTICE content.",
    "commercialUse": "allowed",
    "conditions": [
      "Give recipients a copy of the license",
      "Mark modified files with prominent notices that you changed them",
      "Retain copyright, patent, trademark and attribution notices",
      "Include the attribution notices from any NOTICE file in derivative works you distribute"
    ],
    "restrictions": [
      "No permission to use the licensor's trade names, trademarks or product names beyond describing the origin of the work",
      "Patent license terminates if you start patent litigation alleging the work infringes a patent"
    ],
    "networkClause": false,
    "patentGrant": true,
    "verifiedAt": "2026-12-05"
  },
  {
    "id": "BSD-3-Clause",
    "name": "BSD 3-Clause \"New\" or \"Revised\" License",
    "family": "permissive",
    "osiApproved": true,
    "textUrl": "https://opensource.org/license/bsd-3-clause",
    "summary": "A permissive license allowing redistribution and use in source and binary form, with or without modification. Notices must be kept and contributor names may not be used to endorse derived products.",
    "commercialUse": "allowed",
    "conditions": [
      "Retain the copyright notice, conditions and disclaimer in source redistributions",
      "Reproduce the copyright notice, conditions and disclaimer in documentation for binary redistributions"
    ],
    "restrictions": [
      "Do not use the name of the copyright holder or contributors to endorse or promote derived products without written permission"
    ],
    "networkClause": false,
    "patentGrant": null,
    "verifiedAt": "2026-12-05"
  },
  {
    "id": "BSD-2-Clause",
    "name": "BSD 2-Clause \"Simplified\" License",
    "family": "permissive",
    "osiApproved": true,
    "textUrl": "https://opensource.org/license/bsd-2-clause",
    "summary": "A permissive license allowing redistribution and use in source and binary form, with or without modification. The only conditions are keeping the copyright notice, conditions and disclaimer.",
    "commercialUse": "allowed",
    "conditions": [
      "Retain the copyright notice, conditions and disclaimer in source redistributions",
      "Reproduce the copyright notice, conditions and disclaimer in documentation for binary redistributions"
    ],
    "restrictions": [],
    "networkClause": false,
    "patentGrant": null,
    "verifiedAt": "2026-12-05"
  },
  {
    "id": "ISC",
    "name": "ISC License",
    "family": "permissive",
    "osiApproved": true,
    "textUrl": "https://opensource.org/license/isc-license-txt",
    "summary": "A very short permissive license allowing use, copying, modification and distribution for any purpose, with or without fee. The copyright and permission notice must appear in all copies.",
    "commercialUse": "allowed",
    "conditions": [
      "Keep the copyright notice and permission notice in all copies"
    ],
    "restrictions": [],
    "networkClause": false,
    "patentGrant": null,
    "verifiedAt": "2026-12-05"
  },
  {
    "id": "0BSD",
    "name": "Zero-Clause BSD",
    "family": "permissive",
    "osiApproved": true,
    "textUrl": "https://opensource.org/license/0bsd",
    "summary": "A public-domain-like license allowing use, copying, modification and distribution for any purpose with or without fee. Unlike ISC, it does not require keeping any notice.",
    "commercialUse": "allowed",
    "conditions": [],
    "restrictions": [],
    "networkClause": false,
    "patentGrant": null,
    "notes": "OSI notes 0BSD is an alteration of the ISC license and was originally approved as \"Free Public License 1.0.0\".",
    "verifiedAt": "2026-12-05"
  },
  {
    "id": "PostgreSQL",
    "name": "The PostgreSQL License",
    "family": "permissive",
    "osiApproved": true,
    "textUrl": "https://opensource.org/license/postgresql",
    "summary": "A permissive license allowing use, copying, modification and distribution for any purpose without fee or written agreement. The copyright notice and license paragraphs must appear in all copies.",
    "commercialUse": "allowed",
    "conditions": [
      "Include the copyright notice and the license paragraphs in all copies"
    ],
    "restrictions": [],
    "networkClause": false,
    "patentGrant": null,
    "verifiedAt": "2026-12-05"
  },
  {
    "id": "MPL-2.0",
    "name": "Mozilla Public License 2.0",
    "family": "weak-copyleft",
    "osiApproved": true,
    "textUrl": "https://www.mozilla.org/en-US/MPL/2.0/",
    "summary": "A file-level copyleft license: files containing MPL code must stay under the MPL and their source must be available when distributed. New files in a larger work can use any license, including proprietary ones.",
    "commercialUse": "allowed-with-conditions",
    "conditions": [
      "Distribute modified MPL-covered files under the MPL and tell recipients how to get the source",
      "When distributing executables, make the MPL-covered source available at no more than distribution cost",
      "Do not remove or alter license, copyright or patent notices in the source",
      "Obligations apply only when distributing outside your organization (per Mozilla FAQ)"
    ],
    "restrictions": [
      "No trademark rights are granted",
      "Patent rights terminate if you sue alleging a Contributor Version infringes a patent"
    ],
    "networkClause": false,
    "patentGrant": true,
    "notes": "Mozilla FAQ: code running on a server is not 'distributed'; client-side code (HTML/CSS/JS) sent to users is. Compatible with GPL/LGPL/AGPL as Secondary Licenses unless marked 'Incompatible With Secondary Licenses'. FAQ: https://www.mozilla.org/en-US/MPL/2.0/FAQ/",
    "verifiedAt": "2026-12-05"
  },
  {
    "id": "LGPL-2.1",
    "name": "GNU Lesser General Public License v2.1",
    "family": "weak-copyleft",
    "osiApproved": true,
    "textUrl": "https://www.gnu.org/licenses/old-licenses/lgpl-2.1.html",
    "summary": "A library-focused copyleft license: changes to the library itself must stay under the LGPL, but programs that merely link to it may use other terms. Distributors of linked works must let users relink with a modified library.",
    "commercialUse": "allowed-with-conditions",
    "conditions": [
      "Modified versions of the library must be licensed under the LGPL and mark changed files",
      "Provide complete corresponding source for the library when distributing it",
      "For works linked with the library, permit modification and reverse engineering for debugging, and enable relinking (e.g. via shared library)",
      "Give prominent notice that the library is used and include a copy of the license"
    ],
    "restrictions": [
      "Cannot impose further restrictions on recipients' exercise of granted rights"
    ],
    "networkClause": false,
    "patentGrant": false,
    "notes": "patentGrant=false: the text addresses patents (section 11) but contains no express patent license.",
    "verifiedAt": "2026-12-05"
  },
  {
    "id": "LGPL-3.0",
    "name": "GNU Lesser General Public License v3.0",
    "family": "weak-copyleft",
    "osiApproved": true,
    "textUrl": "https://www.gnu.org/licenses/lgpl-3.0.html",
    "summary": "A set of additional permissions on top of GPL-3.0 that lets applications use or link to an LGPL library under terms of their choice. The library portion and modifications to it remain under the (L)GPL.",
    "commercialUse": "allowed-with-conditions",
    "conditions": [
      "Give prominent notice that the Library is used and is covered by the LGPL; include copies of the GPL and LGPL",
      "For combined works, allow modification of the Library portion and reverse engineering to debug such modifications",
      "Provide Minimal Corresponding Source and relinkable application code, or use a suitable shared-library mechanism"
    ],
    "restrictions": [],
    "networkClause": false,
    "patentGrant": true,
    "notes": "patentGrant=true via incorporation of GPL-3.0 section 11.",
    "verifiedAt": "2026-12-05"
  },
  {
    "id": "GPL-2.0",
    "name": "GNU General Public License v2.0",
    "family": "strong-copyleft",
    "osiApproved": true,
    "textUrl": "https://www.gnu.org/licenses/old-licenses/gpl-2.0.html",
    "summary": "A strong copyleft license: any distributed work that contains or is derived from GPL code must be licensed as a whole under the GPL, with source code made available. Running the program and internal use are not restricted.",
    "commercialUse": "allowed-with-conditions",
    "conditions": [
      "License the whole distributed derivative work under the GPL-2.0 at no charge to third parties",
      "Accompany binaries with complete corresponding source, or a written offer valid for at least three years",
      "Mark modified files with notices of the changes and the date",
      "Keep copyright notices, warranty disclaimers and give recipients a copy of the license"
    ],
    "restrictions": [
      "Cannot impose further restrictions on recipients' rights",
      "If other obligations (e.g. a patent license) prevent compliance, you may not distribute at all"
    ],
    "networkClause": false,
    "patentGrant": false,
    "notes": "patentGrant=false: section 7 addresses patents but there is no express patent license.",
    "verifiedAt": "2026-12-05"
  },
  {
    "id": "GPL-3.0",
    "name": "GNU General Public License v3.0",
    "family": "strong-copyleft",
    "osiApproved": true,
    "textUrl": "https://www.gnu.org/licenses/gpl-3.0.html",
    "summary": "A strong copyleft license: works based on GPL code that you convey must be licensed as a whole under the GPL-3.0 with Corresponding Source. Adds an express patent grant and anti-tivoization rules for consumer devices.",
    "commercialUse": "allowed-with-conditions",
    "conditions": [
      "License the entire conveyed work under GPL-3.0",
      "Provide machine-readable Corresponding Source with object code",
      "Mark modified versions with prominent notices and a relevant date",
      "Provide Installation Information for User Products (consumer devices)"
    ],
    "restrictions": [
      "Cannot impose further restrictions such as license fees or royalties on granted rights",
      "Mere interaction with a user over a network is not conveying, so no source obligation for SaaS use alone"
    ],
    "networkClause": false,
    "patentGrant": true,
    "verifiedAt": "2026-12-05"
  },
  {
    "id": "AGPL-3.0",
    "name": "GNU Affero General Public License v3.0",
    "family": "network-copyleft",
    "osiApproved": true,
    "textUrl": "https://www.gnu.org/licenses/agpl-3.0.html",
    "summary": "GPL-3.0 plus a network clause: if you modify the program and let users interact with it over a network, you must offer those users the Corresponding Source of your modified version. Otherwise it works like GPL-3.0.",
    "commercialUse": "allowed-with-conditions",
    "conditions": [
      "Section 13: offer remote network users of a modified version the Corresponding Source at no charge",
      "License the entire conveyed work under AGPL-3.0 and provide Corresponding Source",
      "Mark modified versions with prominent notices and a relevant date"
    ],
    "restrictions": [
      "Cannot impose further restrictions such as license fees or royalties on granted rights"
    ],
    "networkClause": true,
    "patentGrant": true,
    "notes": "OSI approval confirmed via Redis licensing page ('AGPLv3 is an OSI-approved open source license'); the OSI popular-licenses list page fetched did not list AGPL.",
    "verifiedAt": "2026-12-05"
  },
  {
    "id": "BUSL-1.1",
    "name": "Business Source License 1.1",
    "family": "source-available",
    "osiApproved": false,
    "textUrl": "https://mariadb.com/bsl11/",
    "summary": "A source-available license allowing copying, modification, redistribution and non-production use; production use is allowed only as permitted by the licensor's 'Additional Use Grant'. Each version converts to an open-source Change License on its Change Date.",
    "commercialUse": "restricted",
    "conditions": [
      "Conspicuously display the license on each original or modified copy",
      "Production use only within the licensor-specified Additional Use Grant; otherwise purchase a commercial license",
      "All copies and derivative works remain subject to the license until the Change Date"
    ],
    "restrictions": [
      "Non-production use only unless an Additional Use Grant permits production use",
      "Any violation terminates rights for the current and all other versions",
      "Terraform 1.6.0+ (licensor now listed as IBM): production use allowed except offering it to third parties on a hosted or embedded basis to compete with the licensor's paid versions"
    ],
    "networkClause": false,
    "patentGrant": null,
    "changeDate": "Each version converts to the Change License on the licensor's Change Date or the fourth anniversary of its first public release, whichever comes first. Change License must be GPL-2.0-or-later or GPL-compatible. Terraform: MPL-2.0, four years after publication.",
    "notes": "MariaDB: 'The Business Source License ... is not an Open Source license.' The HashiCorp FAQ (https://www.hashicorp.com/en/license-faq) returned only a cookie-consent page and could not be read; Terraform terms were taken from https://github.com/hashicorp/terraform/blob/main/LICENSE instead.",
    "verifiedAt": "2026-12-05"
  },
  {
    "id": "FSL-1.1",
    "name": "Functional Source License 1.1 (FSL-1.1-ALv2 / FSL-1.1-MIT)",
    "family": "source-available",
    "osiApproved": false,
    "textUrl": "https://fsl.software/FSL-1.1-ALv2.template.md",
    "summary": "A Fair Source license allowing use, modification and redistribution for any purpose except a Competing Use. Each version automatically becomes available under Apache-2.0 (ALv2 variant) or MIT two years after release.",
    "commercialUse": "allowed-with-conditions",
    "conditions": [
      "Include a copy of or link to the terms when redistributing copies, modifications or derivatives",
      "Do not remove copyright notices",
      "Internal use, non-commercial education/research and professional services to licensees are explicitly permitted"
    ],
    "restrictions": [
      "No Competing Use: making it available in a commercial product or service that substitutes for the software or for the licensor's existing products using it, or offers the same or substantially similar functionality",
      "No trademark rights beyond identifying the licensor as origin",
      "Patent license ends if you claim the software infringes a patent"
    ],
    "networkClause": false,
    "patentGrant": true,
    "changeDate": "Converts to Apache-2.0 (FSL-1.1-ALv2) or MIT (FSL-1.1-MIT) on the second anniversary of the date each version is made available.",
    "notes": "Overview and FAQ: https://fsl.software/ ; fsl.software states 'Open Source does not protect against harmful free-riding' as the reason it is not an open source license.",
    "verifiedAt": "2026-12-05"
  },
  {
    "id": "SSPL-1.0",
    "name": "Server Side Public License v1",
    "family": "network-copyleft",
    "osiApproved": false,
    "textUrl": "https://www.mongodb.com/legal/licensing/server-side-public-license",
    "summary": "A GPL-3.0-based license from MongoDB whose section 13 requires anyone offering the program's functionality to third parties as a service to release the source of the entire service stack under the SSPL.",
    "commercialUse": "allowed-with-conditions",
    "conditions": [
      "Section 13: if offering the program as a service, publish the Service Source Code (including management, UI, API, automation, monitoring, backup, storage and hosting software) under the SSPL",
      "License the entire conveyed work under the SSPL and provide Corresponding Source",
      "Mark modified versions with prominent notices and a relevant date"
    ],
    "restrictions": [
      "Offering a service whose value derives entirely or primarily from the program triggers the full service-stack source requirement"
    ],
    "networkClause": true,
    "patentGrant": true,
    "notes": "Not OSI-approved per Redis licensing page ('RSALv2 and SSPLv1, neither of which are OSI-approved licenses'). The MongoDB FAQ (https://www.mongodb.com/legal/licensing/server-side-public-license/faq) loaded but its answers are collapsed and were not readable.",
    "verifiedAt": "2026-12-05"
  },
  {
    "id": "Elastic-2.0",
    "name": "Elastic License 2.0",
    "family": "source-available",
    "osiApproved": false,
    "textUrl": "https://www.elastic.co/licensing/elastic-license",
    "summary": "A short source-available license allowing use, copying, distribution and derivative works, except providing the software as a hosted or managed service or circumventing license-key features.",
    "commercialUse": "allowed-with-conditions",
    "conditions": [
      "Give anyone who receives a copy a copy of these terms",
      "Include prominent notices in modified copies stating you modified the software"
    ],
    "restrictions": [
      "May not provide the software to third parties as a hosted or managed service giving access to a substantial set of its features",
      "May not move, change, disable or circumvent license key functionality or remove functionality protected by it",
      "May not alter, remove or obscure licensing, copyright or other notices"
    ],
    "networkClause": false,
    "patentGrant": true,
    "notes": "osiApproved=false is based on absence from OSI's list; the license page itself does not state OSI status.",
    "verifiedAt": "2026-12-05"
  },
  {
    "id": "SUL-1.0",
    "name": "Sustainable Use License 1.0 (n8n)",
    "family": "source-available",
    "osiApproved": false,
    "textUrl": "https://github.com/n8n-io/n8n/blob/master/LICENSE.md",
    "summary": "n8n's fair-code license allowing use, copying, modification and free redistribution, but only for internal business purposes or non-commercial/personal use.",
    "commercialUse": "restricted",
    "conditions": [
      "Give anyone who receives a copy a copy of these terms",
      "Include a prominent notice in modified copies stating you modified the software"
    ],
    "restrictions": [
      "Use or modify only for your own internal business purposes or for non-commercial or personal use",
      "Distribute or provide to others only free of charge for non-commercial purposes",
      "Do not alter, remove or obscure licensing, copyright or other notices",
      "Files with '.ee.' in the name or '.ee' in the directory name are under the separate n8n Enterprise License"
    ],
    "networkClause": false,
    "patentGrant": true,
    "notes": "n8n docs (https://docs.n8n.io/sustainable-use-license/): commercial consulting/support services are allowed; making n8n available to customers to connect their accounts and build workflows is not internal use. n8n does not call itself open source.",
    "verifiedAt": "2026-12-05"
  },
  {
    "id": "RSALv2",
    "name": "Redis Source Available License 2.0",
    "family": "source-available",
    "osiApproved": false,
    "textUrl": "https://redis.io/legal/rsalv2-agreement/",
    "summary": "A source-available license allowing use, copying, distribution and derivative works, except making the software's functionality available to third parties as a service or in products whose value primarily derives from it.",
    "commercialUse": "allowed-with-conditions",
    "conditions": [
      "Give anyone who receives a copy a copy of the agreement",
      "Include prominent notices in modified copies stating you modified the software"
    ],
    "restrictions": [
      "May not make the software's functionality available to third parties as a service, or distribute it in a way that does so",
      "Includes offering a product or service whose value entirely or primarily derives from the software",
      "May not alter, remove or obscure licensing, copyright or other notices"
    ],
    "networkClause": false,
    "patentGrant": true,
    "notes": "Redis 8+ (Redis Open Source) is tri-licensed RSALv2 or SSPLv1 or AGPLv3 at the user's choice; Redis 7.4.x is RSALv2 or SSPLv1; Redis <= 7.2 is BSD-3-Clause (https://redis.io/legal/licenses/). Redis states RSALv2 'is not an open source license'. Licensor reserves the right to update the agreement.",
    "verifiedAt": "2026-12-05"
  },
  {
    "id": "Dify",
    "name": "Dify Open Source License (modified Apache-2.0)",
    "family": "source-available",
    "osiApproved": false,
    "textUrl": "https://github.com/langgenius/dify/blob/main/LICENSE",
    "summary": "Apache-2.0 with additional conditions: commercial use is allowed, but operating a multi-tenant service or removing the frontend logo/copyright requires a commercial license from LangGenius.",
    "commercialUse": "allowed-with-conditions",
    "conditions": [
      "All other rights and restrictions follow Apache-2.0",
      "Contributors agree the producer may change the license and use contributions commercially"
    ],
    "restrictions": [
      "May not operate a multi-tenant environment (one tenant = one workspace) without written authorization",
      "May not remove or modify the LOGO or copyright information in the Dify console or applications (frontend in web/ or the 'web' image)"
    ],
    "networkClause": false,
    "patentGrant": true,
    "notes": "patentGrant=true inferred from 'all other rights and restrictions follow the Apache License 2.0'. Despite its title, osiApproved=false because it adds use restrictions not present in Apache-2.0.",
    "verifiedAt": "2026-12-05"
  },
  {
    "id": "Open-WebUI",
    "name": "Open WebUI License",
    "family": "source-available",
    "osiApproved": false,
    "textUrl": "https://github.com/open-webui/open-webui/blob/main/LICENSE",
    "summary": "BSD-3-Clause plus a branding clause (v0.6.6+): you may not alter, remove or replace 'Open WebUI' branding unless your deployment has 50 or fewer end users in a rolling 30-day period, or you have written permission or an enterprise license.",
    "commercialUse": "allowed-with-conditions",
    "conditions": [
      "Keep the BSD-3 copyright notice, conditions and disclaimer",
      "Keep all 'Open WebUI' branding (name, logo, identifiers) visible and unaltered",
      "Contributors must agree to the project's CLA"
    ],
    "restrictions": [
      "No rebranding or co-branding above 50 end users per rolling 30 days without written permission or an enterprise license",
      "Do not use the copyright holder's name to endorse derived products"
    ],
    "networkClause": false,
    "patentGrant": null,
    "notes": "Code up to and including v0.6.5 remains BSD-3-Clause. Open WebUI's docs (https://docs.openwebui.com/license/) state v0.6.6+ is not an OSI-approved license and that internal use at any scale is free with branding kept.",
    "verifiedAt": "2026-12-05"
  },
  {
    "id": "MSCL-1.0",
    "name": "Monospace Sustainable Core License 1.0 (MSCL-1.0-GPL, Directus)",
    "family": "source-available",
    "osiApproved": false,
    "textUrl": "https://directus.com/license",
    "summary": "Directus's license allowing use, modification and redistribution for any purpose other than a Competing Use, with license-key-protected features. Each version becomes available under GPL-3.0 four years after release.",
    "commercialUse": "allowed-with-conditions",
    "conditions": [
      "Include a copy of or link to the terms and keep copyright notices when redistributing",
      "Do not impose further restrictions or fees on rights granted",
      "Permitted purposes include internal use, non-commercial education/research, and professional services including deploying or hosting for a licensee"
    ],
    "restrictions": [
      "No Competing Use: making the software available to any party in competition with the licensor's paid offerings of the software itself",
      "Must not move, change, disable or circumvent license key functionality to unlock or remove protected functionality",
      "Patent license ends if you claim the software infringes a patent"
    ],
    "networkClause": false,
    "patentGrant": true,
    "changeDate": "Converts to GPL-3.0 on the fourth anniversary of the date each version is made available.",
    "notes": "Same text also fetched from https://raw.githubusercontent.com/directus/directus/main/license (the github.com/.../license.md URL could not be extracted). No revenue threshold appears in the license text itself; any threshold would be in Directus's separate commercial terms, which were not verified.",
    "verifiedAt": "2026-12-05"
  },
  {
    "id": "CockroachDB",
    "name": "CockroachDB Software License",
    "family": "source-available",
    "osiApproved": false,
    "textUrl": "https://www.cockroachlabs.com/cockroachdb-software-license/",
    "summary": "A proprietary source-available license (24.3.0 onward) requiring a License Key and telemetry for anything beyond limited non-production use. A free Enterprise Free key is available to organizations under $10M annual revenue.",
    "commercialUse": "restricted",
    "conditions": [
      "Operate only with a valid License Key, except Limited Non-Production Use (single node or introductory period)",
      "Share Telemetry unless your License Key allows disabling it",
      "Include all Protective Measures in Modified Versions and mark them as modified",
      "Pass a copy of the agreement to anyone receiving the software"
    ],
    "restrictions": [
      "Enterprise Free license only for organizations with combined (incl. parent and affiliates) annual revenue under $10 million; government entities do not qualify",
      "Cannot host CockroachDB as a service for people outside your organization without purchasing a license",
      "Rights limited to operating, evaluating, testing, fixing, integrating with and improving CockroachDB; Modified Versions only, not other derivatives",
      "Benchmark disclosure conditions apply"
    ],
    "networkClause": false,
    "patentGrant": true,
    "notes": "Licensing FAQ: https://docs.cockroachlabs.com/docs/stable/licensing-faqs (redirected from cockroachlabs.com/docs). Clusters are throttled to 5 concurrent transactions without a valid key/telemetry after grace periods.",
    "verifiedAt": "2026-12-05"
  },
  {
    "id": "Llama-4-Community",
    "name": "Llama 4 Community License Agreement",
    "family": "model",
    "osiApproved": false,
    "textUrl": "https://dev.meta.ai/llama/llama4/license/",
    "summary": "Meta's royalty-free license to use, modify and distribute Llama 4 materials, with attribution, naming and Acceptable Use Policy obligations. Companies above 700 million monthly active users need a separate license from Meta.",
    "commercialUse": "allowed-with-conditions",
    "conditions": [
      "Provide a copy of the agreement and prominently display 'Built with Llama' when distributing or making available Llama materials or a product/service containing them",
      "Prefix any distributed model trained or fine-tuned with Llama materials or outputs with 'Llama' in its name",
      "Retain the required attribution notice in a 'Notice' text file",
      "Comply with the Llama 4 Acceptable Use Policy and applicable law"
    ],
    "restrictions": [
      "If you or affiliates had more than 700 million monthly active users in the month before the Llama 4 release date, you must request a license from Meta",
      "Licenses terminate if you sue Meta or others alleging Llama materials or outputs infringe your IP",
      "No trademark license beyond the required 'Llama' naming"
    ],
    "networkClause": true,
    "patentGrant": null,
    "notes": "networkClause=true because obligations apply to products or services that are 'made available', not only to distributed copies. Only the Llama 4 license (effective April 5, 2025) was verified; Llama 3.x versions have their own license texts that were not fetched. llama.com/llama4/license redirects to dev.meta.ai.",
    "verifiedAt": "2026-12-05"
  },
  {
    "id": "Gemma",
    "name": "Gemma Terms of Use",
    "family": "model",
    "osiApproved": false,
    "textUrl": "https://gemma.ai/resources/terms/",
    "summary": "Google's terms for Gemma 1 through Gemma 3n and related models: use, modification and distribution are allowed if the Prohibited Use Policy restrictions are passed on to downstream users. Gemma 4 uses a separate license.",
    "commercialUse": "allowed-with-conditions",
    "conditions": [
      "Include the Section 3.2 use restrictions as an enforceable provision in agreements governing Gemma or Model Derivatives",
      "Give all third-party recipients a copy of the agreement and mark modified files",
      "Non-hosted distributions must include a 'Notice' file stating Gemma is provided under the Gemma Terms of Use"
    ],
    "restrictions": [
      "Must not use Gemma Services for uses in the Gemma Prohibited Use Policy or in violation of law",
      "Google may remotely restrict usage it reasonably believes violates the agreement",
      "Model Derivatives include models trained by distillation or on synthetic Gemma outputs"
    ],
    "networkClause": true,
    "patentGrant": null,
    "notes": "'Distribution' explicitly includes offering Gemma as a Hosted Service via API or web, so hosted use triggers the pass-through obligations. Last modified April 1, 2026. ai.google.dev/gemma/terms redirects to gemma.ai. Gemma 4 license (https://gemma.ai/resources/apache-2/) was not fetched.",
    "verifiedAt": "2026-12-05"
  },
  {
    "id": "BigCode-OpenRAIL-M",
    "name": "BigCode OpenRAIL-M",
    "family": "model",
    "osiApproved": false,
    "textUrl": "https://www.bigcode-project.org/docs/pages/bigcode-openrail/",
    "summary": "A responsible-AI model license (used for StarCoder) allowing royalty-free research, commercial and non-commercial use and redistribution, provided use restrictions in Attachment A are honored and passed on to downstream users.",
    "commercialUse": "allowed-with-conditions",
    "conditions": [
      "Include paragraph 4 and the Attachment A use restrictions (or equivalent) in any agreement for sharing the model or modifications",
      "Apply the same use restrictions to end users of products or SaaS built on the model",
      "Disclaim that generated code/content placed in public contexts is machine-generated"
    ],
    "restrictions": [
      "Must not use the model to generate or disseminate malware",
      "Must not use it in violation of law, to impersonate humans for deception, or for undisclosed fully automated decisions affecting legal rights"
    ],
    "networkClause": true,
    "patentGrant": true,
    "notes": "Based on the BigCode FAQ page; the agreement text itself is hosted at https://huggingface.co/spaces/bigcode/bigcode-model-license-agreement (not fetched). FAQ states it is not OSI open source and includes copyright and patent licenses. networkClause=true because the FAQ says SaaS offerings must impose the use restrictions on users.",
    "verifiedAt": "2026-12-05"
  },
  {
    "id": "Stability-AI-Community",
    "name": "Stability AI Community License Agreement",
    "family": "model",
    "osiApproved": false,
    "textUrl": "https://stability.ai/community-license-agreement",
    "summary": "Allows free research, non-commercial and limited commercial use of Stability AI models. Commercial use requires registration, and the license terminates once you and affiliates exceed USD $1,000,000 in annual revenue.",
    "commercialUse": "allowed-with-conditions",
    "conditions": [
      "Register with Stability AI for any Commercial Purpose (including internal business operations)",
      "Provide a copy of the agreement and keep the required attribution in a 'Notice' file",
      "Prominently display 'Powered by Stability AI' for products or services using the materials",
      "Comply with the Acceptable Use Policy"
    ],
    "restrictions": [
      "Licenses terminate if you or affiliates generate more than USD $1,000,000 in annual revenue; an enterprise license must be requested",
      "Must not use the materials or outputs to create or improve any foundational generative AI model (other than the Models or Derivative Works)",
      "License is revocable and non-sublicensable"
    ],
    "networkClause": true,
    "patentGrant": null,
    "notes": "Last updated July 5, 2024. networkClause=true because attribution obligations apply to products or services that use the materials, including via hosted service or API. You own outputs to the extent permitted by law.",
    "verifiedAt": "2026-12-05"
  },
  {
    "id": "FLUX-1-dev-NC",
    "name": "FLUX.1 [dev] Non-Commercial License v1.1.1",
    "family": "model",
    "osiApproved": false,
    "textUrl": "https://github.com/black-forest-labs/flux/blob/main/model_licenses/LICENSE-FLUX1-dev",
    "summary": "Black Forest Labs' license allowing FLUX.1 [dev] models to be used, modified and distributed only for non-commercial, non-production purposes. Outputs may be used commercially, with some exceptions.",
    "commercialUse": "not-allowed",
    "conditions": [
      "Implement content filters or review outputs for unlawful content, and disclose AI generation where required by law",
      "Provide a copy of the license and the required Attribution Notice when distributing the model or derivatives",
      "State in the Attribution Notice that you modified the model when distributing derivatives"
    ],
    "restrictions": [
      "No commercial or production use, including revenue-generating activity or use that interacts with or impacts end users",
      "No military, surveillance or biometric processing uses",
      "Outputs may not be used to train, fine-tune or distill a model competitive with FLUX.1 [dev] or FLUX.1 Kontext [dev]",
      "License may be terminated by Black Forest Labs at any time upon notice"
    ],
    "networkClause": false,
    "patentGrant": null,
    "notes": "For-profit entities may use it for testing, evaluation and non-commercial R&D in non-production environments. Commercial licenses are available from bfl.ai.",
    "verifiedAt": "2026-12-05"
  },
  {
    "id": "CC-BY-4.0",
    "name": "Creative Commons Attribution 4.0 International",
    "family": "content",
    "osiApproved": false,
    "textUrl": "https://creativecommons.org/licenses/by/4.0/",
    "summary": "A content license allowing anyone to share and adapt the material for any purpose, even commercially, as long as appropriate credit is given.",
    "commercialUse": "allowed",
    "conditions": [
      "Give appropriate credit, link to the license and indicate if changes were made",
      "Do not suggest the licensor endorses you or your use"
    ],
    "restrictions": [
      "No additional legal terms or technological measures that restrict others from doing what the license permits"
    ],
    "networkClause": false,
    "patentGrant": null,
    "notes": "Content license, not a software license; OSI does not review CC licenses. Facts taken from the CC deed, which CC notes is a summary and not the license itself (legal code: https://creativecommons.org/licenses/by/4.0/legalcode.en).",
    "verifiedAt": "2026-12-05"
  },
  {
    "id": "CC-BY-SA-4.0",
    "name": "Creative Commons Attribution-ShareAlike 4.0 International",
    "family": "content",
    "osiApproved": false,
    "textUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "summary": "A content license allowing sharing and adaptation for any purpose, even commercially, with credit; adaptations you distribute must use the same or a compatible license.",
    "commercialUse": "allowed-with-conditions",
    "conditions": [
      "Give appropriate credit, link to the license and indicate if changes were made",
      "Distribute adaptations under the same license (or one CC lists as compatible)"
    ],
    "restrictions": [
      "No additional legal terms or technological measures that restrict others from doing what the license permits"
    ],
    "networkClause": false,
    "patentGrant": null,
    "notes": "Content license, not a software license; OSI does not review CC licenses. Facts taken from the CC deed (legal code: https://creativecommons.org/licenses/by-sa/4.0/legalcode.en).",
    "verifiedAt": "2026-12-05"
  },
  {
    "id": "CC-BY-NC-SA-4.0",
    "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
    "family": "content",
    "osiApproved": false,
    "textUrl": "https://creativecommons.org/licenses/by-nc-sa/4.0/",
    "summary": "A content license allowing sharing and adaptation with credit for non-commercial purposes only; adaptations must be shared under the same license.",
    "commercialUse": "not-allowed",
    "conditions": [
      "Give appropriate credit, link to the license and indicate if changes were made",
      "Distribute adaptations under the same license"
    ],
    "restrictions": [
      "May not use the material for commercial purposes (use primarily intended for commercial advantage or monetary compensation)",
      "No additional legal terms or technological measures that restrict others from doing what the license permits"
    ],
    "networkClause": false,
    "patentGrant": null,
    "notes": "Content license, not a software license; OSI does not review CC licenses. Facts taken from the CC deed (legal code: https://creativecommons.org/licenses/by-nc-sa/4.0/legalcode.en).",
    "verifiedAt": "2026-12-05"
  },
  {
    "id": "Public-Domain",
    "name": "Public domain dedication (SQLite)",
    "family": "permissive",
    "osiApproved": false,
    "textUrl": "https://sqlite.org/copyright.html",
    "summary": "The authors have dedicated the code and documentation to the public domain, so no license is required. Anyone may copy, modify, publish, use, compile, sell or distribute it for any purpose.",
    "commercialUse": "allowed",
    "conditions": [],
    "restrictions": [],
    "networkClause": false,
    "patentGrant": null,
    "notes": "SQLite is open source but not open contribution: patches are only accepted with a public-domain affidavit. A Warranty of Title can be purchased for jurisdictions that don't recognize public-domain dedication.",
    "verifiedAt": "2026-12-05"
  },
  {
    "id": "CC-BY-SA-2.5",
    "name": "Creative Commons Attribution-ShareAlike 2.5 Generic",
    "family": "content",
    "osiApproved": false,
    "textUrl": "https://creativecommons.org/licenses/by-sa/2.5/",
    "summary": "An older content license allowing sharing and adaptation for any purpose, even commercially, with credit; adaptations must be shared under the same license.",
    "commercialUse": "allowed-with-conditions",
    "conditions": [
      "Give appropriate credit, link to the license and indicate if changes were made",
      "Distribute adaptations under the same license"
    ],
    "restrictions": [
      "No additional legal terms or technological measures that restrict others from doing what the license permits"
    ],
    "networkClause": false,
    "patentGrant": null,
    "notes": "Content license, not a software license. Creative Commons recommends the 4.0 version for new work.",
    "verifiedAt": "2026-12-05"
  }
];

export const FAMILY_LABEL: Record<LicenseFamily, string> = {
  permissive: "Permissive",
  "weak-copyleft": "Weak copyleft",
  "strong-copyleft": "Strong copyleft",
  "network-copyleft": "Network copyleft",
  "source-available": "Source available",
  model: "Model license",
  content: "Content license",
};

export const FAMILY_HELP: Record<LicenseFamily, string> = {
  permissive: "Use it for almost anything, including closed-source products; keep the notices.",
  "weak-copyleft": "Changes to the licensed files or library must stay open; your own code can stay closed.",
  "strong-copyleft": "If you distribute a work that includes it, the whole work must be released under the same license.",
  "network-copyleft": "Letting users interact with a modified version over a network can trigger source-sharing duties.",
  "source-available": "The code is public, but the license restricts some uses — often competing hosted services.",
  model: "AI model terms with use policies, attribution or scale limits that go beyond open-source licenses.",
  content: "A license for documentation and other content rather than software.",
};

export const COMMERCIAL_LABEL: Record<LicenseInfo["commercialUse"], string> = {
  allowed: "Commercial use allowed",
  "allowed-with-conditions": "Commercial use allowed, with conditions",
  restricted: "Commercial use restricted",
  "not-allowed": "Commercial use not allowed",
};

const BY_ID = new Map(LICENSES.map((l) => [l.id.toLowerCase(), l]));

// Names used in the catalog that differ from the ids above.
const ALIASES: Record<string, string> = {
  "fsl-1.1-apache-2.0": "FSL-1.1",
  "fsl-1.1-alv2": "FSL-1.1",
  "fsl-1.1-mit": "FSL-1.1",
  "sustainable use license": "SUL-1.0",
  "monospace sustainable core license 1.0": "MSCL-1.0",
  "dify open source license": "Dify",
  "open webui license": "Open-WebUI",
  "cockroachdb software license": "CockroachDB",
  "llama community license": "Llama-4-Community",
  "gemma terms of use": "Gemma",
  "bigcode openrail-m": "BigCode-OpenRAIL-M",
  "stability ai community license": "Stability-AI-Community",
  "flux.1 [dev] non-commercial": "FLUX-1-dev-NC",
  "public domain": "Public-Domain",
  "elv2": "Elastic-2.0",
};

/** Licenses named in a catalog license string such as "AGPL-3.0 / RSALv2 / SSPL-1.0". */
export function licensesIn(license: string | null | undefined): LicenseInfo[] {
  if (!license) return [];
  const found: LicenseInfo[] = [];
  for (const raw of license.split("/")) {
    const part = raw.trim().replace(/\s*\[(schnell|dev)\]$/i, "").toLowerCase();
    const id = ALIASES[part] ?? part;
    const info = BY_ID.get(id.toLowerCase());
    if (info && !found.includes(info)) found.push(info);
  }
  return found;
}

export function licenseById(id: string): LicenseInfo | undefined {
  return BY_ID.get(id.toLowerCase());
}
