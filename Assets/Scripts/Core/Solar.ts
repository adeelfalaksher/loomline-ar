// Solar time and true bearings. +X east, -Z north before the clockwise north offset.
export type V = {x:number, y:number, z:number}
export type Month = 6 | 12
export const RAD = Math.PI / 180
export const clamp = (a:number, lo:number, hi:number) => Math.max(lo, Math.min(hi,a))
export const dot = (a:V,b:V) => a.x*b.x + a.y*b.y + a.z*b.z
export const wrap = (a:number) => ((a%360)+360)%360
export const heading = (v:V) => wrap(Math.atan2(v.x,-v.z)/RAD)
export const turn = (from:number,to:number) => wrap(to-from+180)-180
export const days = (y:number) => (y%4===0 && (y%100!==0 || y%400===0)) ? 366 : 365
export const solarHour = (utc:number, east:number, equationMinutes:number) =>
  ((utc+east/15+equationMinutes/60)%24+24)%24
export const winter = (lat:number):Month => lat<0 ? 6 : 12
export const season = (lat:number,m:Month) => lat===0 ? (m===6?"June":"December") : m===winter(lat)?"Winter":"Summer"
export const target = (lat:number) => clamp(Math.round(Math.abs(lat)),10,40)
export const facing = (lat:number,north:number) => wrap(north+(lat<0?0:180))
export const cities = [
  {name:"Multan",lat:30.2,lon:71.5}, {name:"New York",lat:40.7,lon:-74},
  {name:"London",lat:51.5,lon:-0.1}, {name:"Sydney",lat:-33.8,lon:151.2}
]

// NOAA fractional-year approximation, representative 21st of June or December.
// Input hour is ALREADY local solar time. Longitude/EoT belong only in UTC conversion.
export function solar(lat:number,m:Month,hour:number,north=0,year=2025) {
  const yearDays=days(year)
  const ordinal=(m===6?172:355)+yearDays-365
  const g=2*Math.PI/yearDays*(ordinal-1+(hour-12)/24)
  const c=Math.cos, s=Math.sin
  const equation=229.18*(0.000075+0.001868*c(g)-0.032077*s(g)-0.014615*c(2*g)-0.040849*s(2*g))
  const d=0.006918-0.399912*c(g)+0.070257*s(g)-0.006758*c(2*g)+0.000907*s(2*g)-0.002697*c(3*g)+0.00148*s(3*g)
  const h=(hour-12)*15*RAD, a=lat*RAD, n=north*RAD
  const east=-c(d)*s(h), south=s(a)*c(d)*c(h)-c(a)*s(d)
  const y=clamp(s(a)*s(d)+c(a)*c(d)*c(h),-1,1)
  const v={x:east*c(n)-south*s(n), y, z:east*s(n)+south*c(n)}
  return {ordinal,equation,v,day:y>1e-6,alt:Math.asin(y)/RAD,az:heading(v),hour}
}
export type Sun = ReturnType<typeof solar>

// Observed displacement of a vertical marker's ground shadow (cm).
export function groundHeading(sun:Sun,dx:number,dz:number,reliable:boolean) {
  if(!reliable || !sun.day || sun.alt>80 || dx*dx+dz*dz<100) return null
  return turn(sun.az+180,heading({x:dx,y:0,z:dz}))
}

// Target in eye coordinates, depth positive in front. Prefer right at the antipode.
export function arrow(x:number,y:number,depth:number) {
  const len=Math.sqrt(x*x+y*y)
  return {visible:Math.atan2(len,depth)>35*RAD+1e-8,x:len>1e-6?x/len:1,y:len>1e-6?y/len:0}
}
