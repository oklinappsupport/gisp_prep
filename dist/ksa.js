// The 45 KSAs of the GISCI 2019 exam blueprint: [code, short label, official title].
// Short labels are condensed for small screens; official titles come from the blueprint.
export const KSAS=[
 ['101','Datums, coordinate systems & projections','Understanding of datums, coordinate systems, and projections'],
 ['102','Discrete features & continuous phenomena','Understanding of representation of discrete features and continuous phenomena in GIS'],
 ['103','Earth geometry & approximations','Knowledge of earth geometry and its approximations'],
 ['104','Geomatics & relationships to GIS','Knowledge of basic geomatics and relationships to GIS'],
 ['201','Spatial data models & planar geometry','Understanding of spatial data models and their associated planar geometries'],
 ['202','Spatial data relationships','Understanding of spatial data relationships'],
 ['203','Data quality','Understanding of data quality'],
 ['204','Data resolution','Understanding of data resolution'],
 ['205','Data validation & uncertainty','Understanding of data validation and uncertainty'],
 ['206','Metadata','Understanding of metadata'],
 ['207','Temporal data','Knowledge of temporal data'],
 ['208','Spatial data standards (ISO, FGDC, OGC)','Knowledge of spatial data standards, including ISO, FGDC, and OGC'],
 ['301','Graphic representation techniques','Understanding of graphic representation techniques and implications'],
 ['302','Map design principles & map elements','Understanding of map design principles and essential map elements'],
 ['303','Surface interpretation & representation','Understanding of surface interpretation and representation'],
 ['304','2D & 3D visualization','Understanding of 2D and 3D visualization'],
 ['401','Digitization & manual data collection','Understanding of digitization and other manual data collection and conversion methods'],
 ['402','Field data collection','Knowledge of field data collection'],
 ['403','Automated data collection & conversion','Knowledge of automated data collection and conversion methods'],
 ['404','Remotely sensed data sources','Knowledge of remotely sensed data sources and collection methods'],
 ['405','Crowdsourced & open-source data','Knowledge of acquisition, use, and limitations of crowdsourced and open-source data and services'],
 ['501','Georeferencing, format conversion & transformation','Understanding of georeferencing, data format conversion, and data transformation'],
 ['502','Generalization operations & methods','Understanding of spatial data generalization operations and methods'],
 ['503','Spatial file types','Understanding of spatial file types and their applications and limitations'],
 ['504','Data integration','Understanding of data integration'],
 ['601','Selection queries & views','Understanding of data selection queries and views'],
 ['602','Data classification','Understanding of techniques and implications of data classification'],
 ['603','Analytical operations & methods','Understanding of analytical operations and methods'],
 ['604','Map algebra','Knowledge of map algebra'],
 ['605','Descriptive & spatial statistics','Knowledge of descriptive and spatial statistics'],
 ['701','Relationships among database objects','Understanding of relationships among database objects'],
 ['702','Database design','Understanding of database design'],
 ['703','Database management & administration','Knowledge of database management and administration'],
 ['704','Data security','Knowledge of data security'],
 ['801','Data transfer protocols','Knowledge of data transfer protocols'],
 ['802','Coding, scripting & modeling basics','Knowledge of coding, scripting, and modeling basics'],
 ['803','Application development methods','Awareness of basic application development methods'],
 ['901','Systems architecture & design','Knowledge of systems architecture and design, including various GIS softwares, platforms, and environments'],
 ['902','Systems & application security','Knowledge of systems and application security'],
 ['903','Trends in geospatial technology','Awareness of trends in geospatial technology'],
 ['1001','Work-related policies & procedures','Understanding of appropriate interpretation of work-related policies and procedures'],
 ['1002','Ethics in technical GIS work','Understanding of ethics related to technical GIS work'],
 ['1003','Managing, documenting & communicating GIS work','Knowledge of managing, documenting, and communicating GIS work'],
 ['1004','GIS across other professions','Awareness of how GIS is used across other professions'],
 ['1005','Professional organizations & certification','Awareness of GIS-related professional organizations and certification'],
];
export const KSA_BY_CODE=new Map(KSAS.map(([code,short,full])=>[code,{code,short,full,domain:Math.floor(Number(code)/100)}]));
// Section of GISCI's online Official Study Guide (2019 blueprint, from the 2026 guide) that holds the
// official sample question for each KSA. Linked, never copied: the content is © GISCI, all rights reserved.
// Checked Dec 6, 2026. KSA 1002 has no section on GISCI's page; KSAs 1004 and 1005 have no sample question.
const GUIDE_PAGES={1:'Conceptual-Foundations',2:'Geospatial-Data-Fundamentals',3:'Cartography-and-Visualization',4:'Data-Acquisition',5:'Data-Manipulation',6:'Analytical-Methods',7:'Database-Design-and-Management',8:'Application-Development',9:'Systems-Design-and-Management',10:'Professional-Practice'};
const ANCHORS={'101':'one','102':'two','103':'three','104':'four','201':'one','202':'two','203':'three','204':'four','205':'five','206':'six','207':'seven','208':'eight','301':'one','302':'two','303':'three','304':'four','401':'one','402':'two','403':'four','404':'five','405':'six','501':'one','502':'two','503':'three','504':'four','601':'one','602':'two','603':'three','604':'four','605':'five','701':'one','702':'two','703':'three','704':'four','801':'one','802':'two','803':'three','901':'one','902':'two','903':'three','1001':'one','1003':'two','1004':'three','1005':'four'};
const NO_SAMPLE=new Set(['1002','1004','1005']);
export const guidePageUrl=domain=>`https://www.gisci.org/Study-Guide/${GUIDE_PAGES[domain]}`;
export function officialGuide(ksa){const code=String(ksa),domain=Math.floor(Number(code)/100);if(!GUIDE_PAGES[domain])return null;const a=ANCHORS[code];
 return {url:guidePageUrl(domain)+(a?'#anchor'+a:''),hasSection:!!a,hasSample:!!a&&!NO_SAMPLE.has(code)};}
