import{D as hn,w as Ye,H as je,s as ur,r as Fi,h as Qc,j as Fn,g as ms,S as Yl,e as jc,x as tu,v as eu,y as hi}from"./index-CsdVi3uz.js";/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const ta="187",nu=0,Pa=1,iu=2,vs=1,su=2,gs=3,Ci=0,an=1,we=2,Qi=0,Ms=1,xr=2,La=3,Ia=4,ru=5,Ki=100,ou=101,au=102,lu=103,cu=104,uu=200,hu=201,fu=202,du=203,Zl=204,Jl=205,pu=206,mu=207,gu=208,_u=209,xu=210,vu=211,Mu=212,Su=213,yu=214,lo=0,co=1,uo=2,ws=3,ho=4,fo=5,po=6,mo=7,$l=0,Eu=1,Tu=2,ei=0,Kl=1,Ql=2,jl=3,ea=4,tc=5,ec=6,nc=7,ic=300,es=301,bs=302,Lr=303,Ir=304,ii=1e3,jn=1001,go=1002,tn=1003,wu=1004,Bs=1005,pn=1006,Dr=1007,pi=1008,_n=1009,sc=1010,rc=1011,As=1012,na=1013,Wn=1014,Pn=1015,Xn=1016,ia=1017,sa=1018,ns=1020,oc=35902,ac=35899,lc=1021,cc=1022,Hn=1023,xi=1026,mi=1027,ra=1028,oa=1029,Pi=1030,aa=1031,la=1033,hr=33776,fr=33777,dr=33778,pr=33779,_o=35840,xo=35841,vo=35842,Mo=35843,So=36196,yo=37492,Eo=37496,To=37488,wo=37489,vr=37490,bo=37491,Ao=37808,Ro=37809,Co=37810,Po=37811,Lo=37812,Io=37813,Do=37814,No=37815,Uo=37816,Fo=37817,Oo=37818,Bo=37819,zo=37820,Go=37821,Ho=36492,ko=36494,Vo=36495,Wo=36283,Xo=36284,Mr=36285,qo=36286,bu=3200,Yo=0,Au=1,di="",Te="srgb",Sr="srgb-linear",yr="linear",De="srgb",Nr=7680,Ru=519,Cu=512,Pu=513,Lu=514,uc=515,Iu=516,Du=517,hc=518,fc=519,Nu=35044,Da="300 es",Ln=2e3,Rs=2001;function Uu(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function Cs(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Fu(){const i=Cs("canvas");return i.style.display="block",i}const Na={};function Ua(...i){const t="THREE."+i.shift();console.log(t,...i)}function dc(i){const t=i[0];if(typeof t=="string"&&t.startsWith("TSL:")){const e=i[1];e&&e.isStackTrace?i[0]+=" "+e.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function ce(...i){i=dc(i);const t="THREE."+i.shift();{const e=i[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...i)}}function Pe(...i){i=dc(i);const t="THREE."+i.shift();{const e=i[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...i)}}function mr(...i){const t=i.join(" ");t in Na||(Na[t]=!0,ce(...i))}function Ou(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}const Bu={[lo]:lo,[uo]:po,[ho]:ho,[ws]:fo,[co]:co,[po]:uo,[mo]:mo,[fo]:ws};class Di{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){const n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){const n=this._listeners;if(n===void 0)return;const s=n[t];if(s!==void 0){const r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){const e=this._listeners;if(e===void 0)return;const n=e[t.type];if(n!==void 0){t.target=this;const s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}}const rn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let Fa=1234567;const Ss=Math.PI/180,Ps=180/Math.PI;function Ni(){const i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(rn[i&255]+rn[i>>8&255]+rn[i>>16&255]+rn[i>>24&255]+"-"+rn[t&255]+rn[t>>8&255]+"-"+rn[t>>16&15|64]+rn[t>>24&255]+"-"+rn[e&63|128]+rn[e>>8&255]+"-"+rn[e>>16&255]+rn[e>>24&255]+rn[n&255]+rn[n>>8&255]+rn[n>>16&255]+rn[n>>24&255]).toLowerCase()}function ve(i,t,e){return Math.max(t,Math.min(e,i))}function ca(i,t){return(i%t+t)%t}function zu(i,t,e,n,s){return n+(i-t)*(s-n)/(e-t)}function Gu(i,t,e){return i!==t?(e-i)/(t-i):0}function ys(i,t,e){return(1-e)*i+e*t}function Hu(i,t,e,n){return ys(i,t,1-Math.exp(-e*n))}function ku(i,t=1){return t-Math.abs(ca(i,t*2)-t)}function Vu(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*(3-2*i))}function Wu(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*i*(i*(i*6-15)+10))}function Xu(i,t){return i+Math.floor(Math.random()*(t-i+1))}function qu(i,t){return i+Math.random()*(t-i)}function Yu(i){return i*(.5-Math.random())}function Zu(i){i!==void 0&&(Fa=i);let t=Fa+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Ju(i){return i*Ss}function $u(i){return i*Ps}function Ku(i){return i>0&&Number.isInteger(i)&&2**Math.round(Math.log2(i))===i}function Qu(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function pc(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function ju(i,t,e,n,s){const r=Math.cos,o=Math.sin,a=r(e/2),l=o(e/2),c=r((t+n)/2),u=o((t+n)/2),h=r((t-n)/2),f=o((t-n)/2),d=r((n-t)/2),g=o((n-t)/2);switch(s){case"XYX":i.set(a*u,l*h,l*f,a*c);break;case"YZY":i.set(l*f,a*u,l*h,a*c);break;case"ZXZ":i.set(l*h,l*f,a*u,a*c);break;case"XZX":i.set(a*u,l*g,l*d,a*c);break;case"YXY":i.set(l*d,a*u,l*g,a*c);break;case"ZYZ":i.set(l*g,l*d,a*u,a*c);break;default:ce("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function ua(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function mc(i,t){if(t.constructor===Float32Array)return i;const e=ua(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/e,-1)}function gc(i,t){if(t.constructor===Float32Array)return i;const e=ua(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*e)}const dn={DEG2RAD:Ss,RAD2DEG:Ps,generateUUID:Ni,clamp:ve,euclideanModulo:ca,mapLinear:zu,inverseLerp:Gu,lerp:ys,damp:Hu,pingpong:ku,smoothstep:Vu,smootherstep:Wu,randInt:Xu,randFloat:qu,randFloatSpread:Yu,seededRandom:Zu,degToRad:Ju,radToDeg:$u,isPowerOfTwo:Ku,ceilPowerOfTwo:Qu,floorPowerOfTwo:pc,setQuaternionFromProperEuler:ju,normalize:gc,denormalize:mc},wa=class wa{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=ve(this.x,t.x,e.x),this.y=ve(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=ve(this.x,t,e),this.y=ve(this.y,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(ve(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(ve(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*s+t.x,this.y=r*s+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};wa.prototype.isVector2=!0;let It=wa;class kn{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,o,a){let l=n[s+0],c=n[s+1],u=n[s+2],h=n[s+3],f=r[o+0],d=r[o+1],g=r[o+2],M=r[o+3];if(h!==M||l!==f||c!==d||u!==g){let m=l*f+c*d+u*g+h*M;m<0&&(f=-f,d=-d,g=-g,M=-M,m=-m);let p=1-a;if(m<.9995){const x=Math.acos(m),E=Math.sin(x);p=Math.sin(p*x)/E,a=Math.sin(a*x)/E,l=l*p+f*a,c=c*p+d*a,u=u*p+g*a,h=h*p+M*a}else{l=l*p+f*a,c=c*p+d*a,u=u*p+g*a,h=h*p+M*a;const x=1/Math.sqrt(l*l+c*c+u*u+h*h);l*=x,c*=x,u*=x,h*=x}}t[e]=l,t[e+1]=c,t[e+2]=u,t[e+3]=h}static multiplyQuaternionsFlat(t,e,n,s,r,o){const a=n[s],l=n[s+1],c=n[s+2],u=n[s+3],h=r[o],f=r[o+1],d=r[o+2],g=r[o+3];return t[e]=a*g+u*h+l*d-c*f,t[e+1]=l*g+u*f+c*h-a*d,t[e+2]=c*g+u*d+a*f-l*h,t[e+3]=u*g-a*h-l*f-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,l=Math.sin,c=a(n/2),u=a(s/2),h=a(r/2),f=l(n/2),d=l(s/2),g=l(r/2);switch(o){case"XYZ":this._x=f*u*h+c*d*g,this._y=c*d*h-f*u*g,this._z=c*u*g+f*d*h,this._w=c*u*h-f*d*g;break;case"YXZ":this._x=f*u*h+c*d*g,this._y=c*d*h-f*u*g,this._z=c*u*g-f*d*h,this._w=c*u*h+f*d*g;break;case"ZXY":this._x=f*u*h-c*d*g,this._y=c*d*h+f*u*g,this._z=c*u*g+f*d*h,this._w=c*u*h-f*d*g;break;case"ZYX":this._x=f*u*h-c*d*g,this._y=c*d*h+f*u*g,this._z=c*u*g-f*d*h,this._w=c*u*h+f*d*g;break;case"YZX":this._x=f*u*h+c*d*g,this._y=c*d*h+f*u*g,this._z=c*u*g-f*d*h,this._w=c*u*h-f*d*g;break;case"XZY":this._x=f*u*h-c*d*g,this._y=c*d*h-f*u*g,this._z=c*u*g+f*d*h,this._w=c*u*h+f*d*g;break;default:ce("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],s=e[4],r=e[8],o=e[1],a=e[5],l=e[9],c=e[2],u=e[6],h=e[10],f=n+a+h;if(f>0){const d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(u-l)*d,this._y=(r-c)*d,this._z=(o-s)*d}else if(n>a&&n>h){const d=2*Math.sqrt(1+n-a-h);this._w=(u-l)/d,this._x=.25*d,this._y=(s+o)/d,this._z=(r+c)/d}else if(a>h){const d=2*Math.sqrt(1+a-n-h);this._w=(r-c)/d,this._x=(s+o)/d,this._y=.25*d,this._z=(l+u)/d}else{const d=2*Math.sqrt(1+h-n-a);this._w=(o-s)/d,this._x=(r+c)/d,this._y=(l+u)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(ve(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,s=t._y,r=t._z,o=t._w,a=e._x,l=e._y,c=e._z,u=e._w;return this._x=n*u+o*a+s*c-r*l,this._y=s*u+o*l+r*a-n*c,this._z=r*u+o*c+n*l-s*a,this._w=o*u-n*a-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=this.dot(t);a<0&&(n=-n,s=-s,r=-r,o=-o,a=-a);let l=1-e;if(a<.9995){const c=Math.acos(a),u=Math.sin(c);l=Math.sin(l*c)/u,e=Math.sin(e*c)/u,this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+o*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+o*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}const ba=class ba{constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Oa.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Oa.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(t){const e=this.x,n=this.y,s=this.z,r=t.x,o=t.y,a=t.z,l=t.w,c=2*(o*s-a*n),u=2*(a*e-r*s),h=2*(r*n-o*e);return this.x=e+l*c+o*h-a*u,this.y=n+l*u+a*c-r*h,this.z=s+l*h+r*u-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=ve(this.x,t.x,e.x),this.y=ve(this.y,t.y,e.y),this.z=ve(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=ve(this.x,t,e),this.y=ve(this.y,t,e),this.z=ve(this.z,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(ve(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,s=t.y,r=t.z,o=e.x,a=e.y,l=e.z;return this.x=s*l-r*a,this.y=r*o-n*l,this.z=n*a-s*o,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Ur.copy(this).projectOnVector(t),this.sub(Ur)}reflect(t){return this.sub(Ur.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(ve(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};ba.prototype.isVector3=!0;let O=ba;const Ur=new O,Oa=new kn,Aa=class Aa{constructor(t,e,n,s,r,o,a,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,l,c)}set(t,e,n,s,r,o,a,l,c){const u=this.elements;return u[0]=t,u[1]=s,u[2]=a,u[3]=e,u[4]=r,u[5]=l,u[6]=n,u[7]=o,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],u=n[4],h=n[7],f=n[2],d=n[5],g=n[8],M=s[0],m=s[3],p=s[6],x=s[1],E=s[4],v=s[7],L=s[2],A=s[5],_=s[8];return r[0]=o*M+a*x+l*L,r[3]=o*m+a*E+l*A,r[6]=o*p+a*v+l*_,r[1]=c*M+u*x+h*L,r[4]=c*m+u*E+h*A,r[7]=c*p+u*v+h*_,r[2]=f*M+d*x+g*L,r[5]=f*m+d*E+g*A,r[8]=f*p+d*v+g*_,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],u=t[8];return e*o*u-e*a*c-n*r*u+n*a*l+s*r*c-s*o*l}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],u=t[8],h=u*o-a*c,f=a*l-u*r,d=c*r-o*l,g=e*h+n*f+s*d;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const M=1/g;return t[0]=h*M,t[1]=(s*c-u*n)*M,t[2]=(a*n-s*o)*M,t[3]=f*M,t[4]=(u*e-s*l)*M,t[5]=(s*r-a*e)*M,t[6]=d*M,t[7]=(n*l-c*e)*M,t[8]=(o*e-n*r)*M,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,o,a){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*o+c*a)+o+t,-s*c,s*l,-s*(-c*o+l*a)+a+e,0,0,1),this}scale(t,e){return mr("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Fr.makeScale(t,e)),this}rotate(t){return mr("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Fr.makeRotation(-t)),this}translate(t,e){return mr("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Fr.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}};Aa.prototype.isMatrix3=!0;let fe=Aa;const Fr=new fe,Ba=new fe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),za=new fe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function th(){const i={enabled:!0,workingColorSpace:Sr,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===De&&(s.r=ni(s.r),s.g=ni(s.g),s.b=ni(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===De&&(s.r=ji(s.r),s.g=ji(s.g),s.b=ji(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===di?yr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Sr]:{primaries:t,whitePoint:n,transfer:yr,toXYZ:Ba,fromXYZ:za,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Te},outputColorSpaceConfig:{drawingBufferColorSpace:Te}},[Te]:{primaries:t,whitePoint:n,transfer:De,toXYZ:Ba,fromXYZ:za,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Te}}}),i}const be=th();function ni(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function ji(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let Oi;class eh{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{Oi===void 0&&(Oi=Cs("canvas")),Oi.width=t.width,Oi.height=t.height;const s=Oi.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=Oi}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=Cs("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=ni(r[o]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(ni(e[n]/255)*255):e[n]=ni(e[n]);return{data:e,width:t.width,height:t.height}}else return ce("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let nh=0;class ha{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:nh++}),this.uuid=Ni(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){const e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Or(s[o].image)):r.push(Or(s[o]))}else r=Or(s);n.url=r}return e||(t.images[this.uuid]=n),n}}function Or(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?eh.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(ce("Texture: Unable to serialize Texture."),{})}let ih=0;const Br=new O;class en extends Di{constructor(t=en.DEFAULT_IMAGE,e=en.DEFAULT_MAPPING,n=jn,s=jn,r=pn,o=pi,a=Hn,l=_n,c=en.DEFAULT_ANISOTROPY,u=di){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:ih++}),this.uuid=Ni(),this.name="",this.source=new ha(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new It(0,0),this.repeat=new It(1,1),this.center=new It(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new fe,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Br).x}get height(){return this.source.getSize(Br).y}get depth(){return this.source.getSize(Br).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(const e in t){const n=t[e];if(n===void 0){ce(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){ce(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==ic)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case ii:t.x=t.x-Math.floor(t.x);break;case jn:t.x=t.x<0?0:1;break;case go:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case ii:t.y=t.y-Math.floor(t.y);break;case jn:t.y=t.y<0?0:1;break;case go:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}en.DEFAULT_IMAGE=null;en.DEFAULT_MAPPING=ic;en.DEFAULT_ANISOTROPY=1;const Ra=class Ra{constructor(t=0,e=0,n=0,s=1){this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r;const l=t.elements,c=l[0],u=l[4],h=l[8],f=l[1],d=l[5],g=l[9],M=l[2],m=l[6],p=l[10];if(Math.abs(u-f)<.01&&Math.abs(h-M)<.01&&Math.abs(g-m)<.01){if(Math.abs(u+f)<.1&&Math.abs(h+M)<.1&&Math.abs(g+m)<.1&&Math.abs(c+d+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const E=(c+1)/2,v=(d+1)/2,L=(p+1)/2,A=(u+f)/4,_=(h+M)/4,T=(g+m)/4;return E>v&&E>L?E<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(E),s=A/n,r=_/n):v>L?v<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(v),n=A/s,r=T/s):L<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(L),n=_/r,s=T/r),this.set(n,s,r,e),this}let x=Math.sqrt((m-g)*(m-g)+(h-M)*(h-M)+(f-u)*(f-u));return Math.abs(x)<.001&&(x=1),this.x=(m-g)/x,this.y=(h-M)/x,this.z=(f-u)/x,this.w=Math.acos((c+d+p-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=ve(this.x,t.x,e.x),this.y=ve(this.y,t.y,e.y),this.z=ve(this.z,t.z,e.z),this.w=ve(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=ve(this.x,t,e),this.y=ve(this.y,t,e),this.z=ve(this.z,t,e),this.w=ve(this.w,t,e),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(ve(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Ra.prototype.isVector4=!0;let He=Ra;class sh extends Di{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:pn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new He(0,0,t,e),this.scissorTest=!1,this.viewport=new He(0,0,t,e),this.textures=[];const s=n.count;for(let r=0;r<s;r++)this.textures[r]=new en({width:t,height:e,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){const e={minFilter:pn,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;const s=Object.assign({},t.textures[e].image);this.textures[e].source=new ha(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){const e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Vn extends sh{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class _c extends en{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=tn,this.minFilter=tn,this.wrapR=jn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class rh extends en{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=tn,this.minFilter=tn,this.wrapR=jn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}}const br=class br{constructor(t,e,n,s,r,o,a,l,c,u,h,f,d,g,M,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,l,c,u,h,f,d,g,M,m)}set(t,e,n,s,r,o,a,l,c,u,h,f,d,g,M,m){const p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=s,p[1]=r,p[5]=o,p[9]=a,p[13]=l,p[2]=c,p[6]=u,p[10]=h,p[14]=f,p[3]=d,p[7]=g,p[11]=M,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new br().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();const e=this.elements,n=t.elements,s=1/Bi.setFromMatrixColumn(t,0).length(),r=1/Bi.setFromMatrixColumn(t,1).length(),o=1/Bi.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,s=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(s),c=Math.sin(s),u=Math.cos(r),h=Math.sin(r);if(t.order==="XYZ"){const f=o*u,d=o*h,g=a*u,M=a*h;e[0]=l*u,e[4]=-l*h,e[8]=c,e[1]=d+g*c,e[5]=f-M*c,e[9]=-a*l,e[2]=M-f*c,e[6]=g+d*c,e[10]=o*l}else if(t.order==="YXZ"){const f=l*u,d=l*h,g=c*u,M=c*h;e[0]=f+M*a,e[4]=g*a-d,e[8]=o*c,e[1]=o*h,e[5]=o*u,e[9]=-a,e[2]=d*a-g,e[6]=M+f*a,e[10]=o*l}else if(t.order==="ZXY"){const f=l*u,d=l*h,g=c*u,M=c*h;e[0]=f-M*a,e[4]=-o*h,e[8]=g+d*a,e[1]=d+g*a,e[5]=o*u,e[9]=M-f*a,e[2]=-o*c,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){const f=o*u,d=o*h,g=a*u,M=a*h;e[0]=l*u,e[4]=g*c-d,e[8]=f*c+M,e[1]=l*h,e[5]=M*c+f,e[9]=d*c-g,e[2]=-c,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){const f=o*l,d=o*c,g=a*l,M=a*c;e[0]=l*u,e[4]=M-f*h,e[8]=g*h+d,e[1]=h,e[5]=o*u,e[9]=-a*u,e[2]=-c*u,e[6]=d*h+g,e[10]=f-M*h}else if(t.order==="XZY"){const f=o*l,d=o*c,g=a*l,M=a*c;e[0]=l*u,e[4]=-h,e[8]=c*u,e[1]=f*h+M,e[5]=o*u,e[9]=d*h-g,e[2]=g*h-d,e[6]=a*u,e[10]=M*h+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(oh,t,ah)}lookAt(t,e,n){const s=this.elements;return mn.subVectors(t,e),mn.lengthSq()===0&&(mn.z=1),mn.normalize(),oi.crossVectors(n,mn),oi.lengthSq()===0&&(Math.abs(n.z)===1?mn.x+=1e-4:mn.z+=1e-4,mn.normalize(),oi.crossVectors(n,mn)),oi.normalize(),zs.crossVectors(mn,oi),s[0]=oi.x,s[4]=zs.x,s[8]=mn.x,s[1]=oi.y,s[5]=zs.y,s[9]=mn.y,s[2]=oi.z,s[6]=zs.z,s[10]=mn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],u=n[1],h=n[5],f=n[9],d=n[13],g=n[2],M=n[6],m=n[10],p=n[14],x=n[3],E=n[7],v=n[11],L=n[15],A=s[0],_=s[4],T=s[8],F=s[12],N=s[1],B=s[5],G=s[9],V=s[13],D=s[2],z=s[6],K=s[10],q=s[14],pt=s[3],et=s[7],ut=s[11],dt=s[15];return r[0]=o*A+a*N+l*D+c*pt,r[4]=o*_+a*B+l*z+c*et,r[8]=o*T+a*G+l*K+c*ut,r[12]=o*F+a*V+l*q+c*dt,r[1]=u*A+h*N+f*D+d*pt,r[5]=u*_+h*B+f*z+d*et,r[9]=u*T+h*G+f*K+d*ut,r[13]=u*F+h*V+f*q+d*dt,r[2]=g*A+M*N+m*D+p*pt,r[6]=g*_+M*B+m*z+p*et,r[10]=g*T+M*G+m*K+p*ut,r[14]=g*F+M*V+m*q+p*dt,r[3]=x*A+E*N+v*D+L*pt,r[7]=x*_+E*B+v*z+L*et,r[11]=x*T+E*G+v*K+L*ut,r[15]=x*F+E*V+v*q+L*dt,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],o=t[1],a=t[5],l=t[9],c=t[13],u=t[2],h=t[6],f=t[10],d=t[14],g=t[3],M=t[7],m=t[11],p=t[15],x=l*d-c*f,E=a*d-c*h,v=a*f-l*h,L=o*d-c*u,A=o*f-l*u,_=o*h-a*u;return e*(M*x-m*E+p*v)-n*(g*x-m*L+p*A)+s*(g*E-M*L+p*_)-r*(g*v-M*A+m*_)}determinantAffine(){const t=this.elements,e=t[0],n=t[4],s=t[8],r=t[1],o=t[5],a=t[9],l=t[2],c=t[6],u=t[10];return e*(o*u-a*c)-n*(r*u-a*l)+s*(r*c-o*l)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],u=t[8],h=t[9],f=t[10],d=t[11],g=t[12],M=t[13],m=t[14],p=t[15],x=e*a-n*o,E=e*l-s*o,v=e*c-r*o,L=n*l-s*a,A=n*c-r*a,_=s*c-r*l,T=u*M-h*g,F=u*m-f*g,N=u*p-d*g,B=h*m-f*M,G=h*p-d*M,V=f*p-d*m,D=x*V-E*G+v*B+L*N-A*F+_*T;if(D===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const z=1/D;return t[0]=(a*V-l*G+c*B)*z,t[1]=(s*G-n*V-r*B)*z,t[2]=(M*_-m*A+p*L)*z,t[3]=(f*A-h*_-d*L)*z,t[4]=(l*N-o*V-c*F)*z,t[5]=(e*V-s*N+r*F)*z,t[6]=(m*v-g*_-p*E)*z,t[7]=(u*_-f*v+d*E)*z,t[8]=(o*G-a*N+c*T)*z,t[9]=(n*N-e*G-r*T)*z,t[10]=(g*A-M*v+p*x)*z,t[11]=(h*v-u*A-d*x)*z,t[12]=(a*F-o*B-l*T)*z,t[13]=(e*B-n*F+s*T)*z,t[14]=(M*E-g*L-m*x)*z,t[15]=(u*L-h*E+f*x)*z,this}scale(t){const e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),s=Math.sin(e),r=1-n,o=t.x,a=t.y,l=t.z,c=r*o,u=r*a;return this.set(c*o+n,c*a-s*l,c*l+s*a,0,c*a+s*l,u*a+n,u*l-s*o,0,c*l-s*a,u*l+s*o,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,o){return this.set(1,n,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){const s=this.elements,r=e._x,o=e._y,a=e._z,l=e._w,c=r+r,u=o+o,h=a+a,f=r*c,d=r*u,g=r*h,M=o*u,m=o*h,p=a*h,x=l*c,E=l*u,v=l*h,L=n.x,A=n.y,_=n.z;return s[0]=(1-(M+p))*L,s[1]=(d+v)*L,s[2]=(g-E)*L,s[3]=0,s[4]=(d-v)*A,s[5]=(1-(f+p))*A,s[6]=(m+x)*A,s[7]=0,s[8]=(g+E)*_,s[9]=(m-x)*_,s[10]=(1-(f+M))*_,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){const s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];const r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let o=Bi.set(s[0],s[1],s[2]).length();const a=Bi.set(s[4],s[5],s[6]).length(),l=Bi.set(s[8],s[9],s[10]).length();r<0&&(o=-o),wn.copy(this);const c=1/o,u=1/a,h=1/l;return wn.elements[0]*=c,wn.elements[1]*=c,wn.elements[2]*=c,wn.elements[4]*=u,wn.elements[5]*=u,wn.elements[6]*=u,wn.elements[8]*=h,wn.elements[9]*=h,wn.elements[10]*=h,e.setFromRotationMatrix(wn),n.x=o,n.y=a,n.z=l,this}makePerspective(t,e,n,s,r,o,a=Ln,l=!1){const c=this.elements,u=2*r/(e-t),h=2*r/(n-s),f=(e+t)/(e-t),d=(n+s)/(n-s);let g,M;if(l)g=r/(o-r),M=o*r/(o-r);else if(a===Ln)g=-(o+r)/(o-r),M=-2*o*r/(o-r);else if(a===Rs)g=-o/(o-r),M=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=u,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=h,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=M,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,r,o,a=Ln,l=!1){const c=this.elements,u=2/(e-t),h=2/(n-s),f=-(e+t)/(e-t),d=-(n+s)/(n-s);let g,M;if(l)g=1/(o-r),M=o/(o-r);else if(a===Ln)g=-2/(o-r),M=-(o+r)/(o-r);else if(a===Rs)g=-1/(o-r),M=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=u,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=h,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=g,c[14]=M,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}};br.prototype.isMatrix4=!0;let Le=br;const Bi=new O,wn=new Le,oh=new O(0,0,0),ah=new O(1,1,1),oi=new O,zs=new O,mn=new O,Ga=new Le,Ha=new kn;class yn{constructor(t=0,e=0,n=0,s=yn.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const s=t.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],u=s[9],h=s[2],f=s[6],d=s[10];switch(e){case"XYZ":this._y=Math.asin(ve(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-u,d),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-ve(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(a,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(ve(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-h,d),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-ve(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(ve(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(a,d));break;case"XZY":this._z=Math.asin(-ve(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-u,d),this._y=0);break;default:ce("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Ga.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Ga,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Ha.setFromEuler(this),this.setFromQuaternion(Ha,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}yn.DEFAULT_ORDER="XYZ";class fa{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let lh=0;const ka=new O,zi=new kn,Zn=new Le,Gs=new O,ls=new O,ch=new O,uh=new kn,Va=new O(1,0,0),Wa=new O(0,1,0),Xa=new O(0,0,1),qa={type:"added"},hh={type:"removed"},Gi={type:"childadded",child:null},zr={type:"childremoved",child:null};class nn extends Di{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:lh++}),this.uuid=Ni(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=nn.DEFAULT_UP.clone();const t=new O,e=new yn,n=new kn,s=new O(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Le},normalMatrix:{value:new fe}}),this.matrix=new Le,this.matrixWorld=new Le,this.matrixAutoUpdate=nn.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=nn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new fa,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return zi.setFromAxisAngle(t,e),this.quaternion.multiply(zi),this}rotateOnWorldAxis(t,e){return zi.setFromAxisAngle(t,e),this.quaternion.premultiply(zi),this}rotateX(t){return this.rotateOnAxis(Va,t)}rotateY(t){return this.rotateOnAxis(Wa,t)}rotateZ(t){return this.rotateOnAxis(Xa,t)}translateOnAxis(t,e){return ka.copy(t).applyQuaternion(this.quaternion),this.position.add(ka.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Va,t)}translateY(t){return this.translateOnAxis(Wa,t)}translateZ(t){return this.translateOnAxis(Xa,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Zn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Gs.copy(t):Gs.set(t,e,n);const s=this.parent;this.updateWorldMatrix(!0,!1),ls.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Zn.lookAt(ls,Gs,this.up):Zn.lookAt(Gs,ls,this.up),this.quaternion.setFromRotationMatrix(Zn),s&&(Zn.extractRotation(s.matrixWorld),zi.setFromRotationMatrix(Zn),this.quaternion.premultiply(zi.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Pe("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(qa),Gi.child=t,this.dispatchEvent(Gi),Gi.child=null):Pe("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(hh),zr.child=t,this.dispatchEvent(zr),zr.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Zn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Zn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Zn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(qa),Gi.child=t,this.dispatchEvent(Gi),Gi.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){const o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ls,t,ch),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ls,uh,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);const t=this.pivot;if(t!==null){const e=t.x,n=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*s,r[13]+=n-r[1]*e-r[5]*n-r[9]*s,r[14]+=s-r[2]*e-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){const s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){const r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,n)}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const l=a.shapes;if(Array.isArray(l))for(let c=0,u=l.length;c<u;c++){const h=l[c];r(t.shapes,h)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(t.materials,this.material[l]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){const l=this.animations[a];s.animations.push(r(t.animations,l))}}if(e){const a=o(t.geometries),l=o(t.materials),c=o(t.textures),u=o(t.images),h=o(t.shapes),f=o(t.skeletons),d=o(t.animations),g=o(t.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),u.length>0&&(n.images=u),h.length>0&&(n.shapes=h),f.length>0&&(n.skeletons=f),d.length>0&&(n.animations=d),g.length>0&&(n.nodes=g)}return n.object=s,n;function o(a){const l=[];for(const c in a){const u=a[c];delete u.metadata,l.push(u)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const s=t.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}}nn.DEFAULT_UP=new O(0,1,0);nn.DEFAULT_MATRIX_AUTO_UPDATE=!0;nn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;class zn extends nn{constructor(){super(),this.isGroup=!0,this.type="Group"}}const fh={type:"move"};class Gr{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new zn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new zn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new O,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new O),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new zn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new O,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new O,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,o=null;const a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(const M of t.hand.values()){const m=e.getJointPose(M,n),p=this._getHandJoint(c,M);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.quaternion,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}const u=c.joints["index-finger-tip"],h=c.joints["thumb-tip"],f=u.position.distanceTo(h.position),d=.02,g=.005;c.inputState.pinching&&f>d+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&f<=d-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(fh)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new zn;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}const xc={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ai={h:0,s:0,l:0},Hs={h:0,s:0,l:0};function Hr(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}class Ae{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Te){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,be.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=be.workingColorSpace){return this.r=t,this.g=e,this.b=n,be.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=be.workingColorSpace){if(t=ca(t,1),e=ve(e,0,1),n=ve(n,0,1),e===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=Hr(o,r,t+1/3),this.g=Hr(o,r,t),this.b=Hr(o,r,t-1/3)}return be.colorSpaceToWorking(this,s),this}setStyle(t,e=Te){function n(r){r!==void 0&&parseFloat(r)<1&&ce("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:ce("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);ce("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Te){const n=xc[t.toLowerCase()];return n!==void 0?this.setHex(n,e):ce("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=ni(t.r),this.g=ni(t.g),this.b=ni(t.b),this}copyLinearToSRGB(t){return this.r=ji(t.r),this.g=ji(t.g),this.b=ji(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Te){return be.workingToColorSpace(on.copy(this),t),Math.round(ve(on.r*255,0,255))*65536+Math.round(ve(on.g*255,0,255))*256+Math.round(ve(on.b*255,0,255))}getHexString(t=Te){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=be.workingColorSpace){be.workingToColorSpace(on.copy(this),e);const n=on.r,s=on.g,r=on.b,o=Math.max(n,s,r),a=Math.min(n,s,r);let l,c;const u=(a+o)/2;if(a===o)l=0,c=0;else{const h=o-a;switch(c=u<=.5?h/(o+a):h/(2-o-a),o){case n:l=(s-r)/h+(s<r?6:0);break;case s:l=(r-n)/h+2;break;case r:l=(n-s)/h+4;break}l/=6}return t.h=l,t.s=c,t.l=u,t}getRGB(t,e=be.workingColorSpace){return be.workingToColorSpace(on.copy(this),e),t.r=on.r,t.g=on.g,t.b=on.b,t}getStyle(t=Te){be.workingToColorSpace(on.copy(this),t);const e=on.r,n=on.g,s=on.b;return t!==Te?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(ai),this.setHSL(ai.h+t,ai.s+e,ai.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(ai),t.getHSL(Hs);const n=ys(ai.h,Hs.h,e),s=ys(ai.s,Hs.s,e),r=ys(ai.l,Hs.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const on=new Ae;Ae.NAMES=xc;class da{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new Ae(t),this.density=e}clone(){return new da(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}}class dh extends nn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new yn,this.environmentIntensity=1,this.environmentRotation=new yn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}}const bn=new O,Jn=new O,kr=new O,$n=new O,Hi=new O,ki=new O,Ya=new O,Vr=new O,Wr=new O,Xr=new O,qr=new He,Yr=new He,Zr=new He;class Cn{constructor(t=new O,e=new O,n=new O){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),bn.subVectors(t,e),s.cross(bn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){bn.subVectors(s,e),Jn.subVectors(n,e),kr.subVectors(t,e);const o=bn.dot(bn),a=bn.dot(Jn),l=bn.dot(kr),c=Jn.dot(Jn),u=Jn.dot(kr),h=o*c-a*a;if(h===0)return r.set(0,0,0),null;const f=1/h,d=(c*l-a*u)*f,g=(o*u-a*l)*f;return r.set(1-d-g,g,d)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,$n)===null?!1:$n.x>=0&&$n.y>=0&&$n.x+$n.y<=1}static getInterpolation(t,e,n,s,r,o,a,l){return this.getBarycoord(t,e,n,s,$n)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,$n.x),l.addScaledVector(o,$n.y),l.addScaledVector(a,$n.z),l)}static getInterpolatedAttribute(t,e,n,s,r,o){return qr.setScalar(0),Yr.setScalar(0),Zr.setScalar(0),qr.fromBufferAttribute(t,e),Yr.fromBufferAttribute(t,n),Zr.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(qr,r.x),o.addScaledVector(Yr,r.y),o.addScaledVector(Zr,r.z),o}static isFrontFacing(t,e,n,s){return bn.subVectors(n,e),Jn.subVectors(t,e),bn.cross(Jn).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return bn.subVectors(this.c,this.b),Jn.subVectors(this.a,this.b),bn.cross(Jn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return Cn.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return Cn.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return Cn.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return Cn.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return Cn.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,s=this.b,r=this.c;let o,a;Hi.subVectors(s,n),ki.subVectors(r,n),Vr.subVectors(t,n);const l=Hi.dot(Vr),c=ki.dot(Vr);if(l<=0&&c<=0)return e.copy(n);Wr.subVectors(t,s);const u=Hi.dot(Wr),h=ki.dot(Wr);if(u>=0&&h<=u)return e.copy(s);const f=l*h-u*c;if(f<=0&&l>=0&&u<=0&&l-u>0)return o=l/(l-u),e.copy(n).addScaledVector(Hi,o);Xr.subVectors(t,r);const d=Hi.dot(Xr),g=ki.dot(Xr);if(g>=0&&d<=g)return e.copy(r);const M=d*c-l*g;if(M<=0&&c>=0&&g<=0)return a=c/(c-g),e.copy(n).addScaledVector(ki,a);const m=u*g-d*h;if(m<=0&&h-u>=0&&d-g>=0)return Ya.subVectors(r,s),a=(h-u)/(h-u+(d-g)),e.copy(s).addScaledVector(Ya,a);const p=1/(m+M+f);return o=M*p,a=f*p,e.copy(n).addScaledVector(Hi,o).addScaledVector(ki,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}class Ui{constructor(t=new O(1/0,1/0,1/0),e=new O(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(An.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(An.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=An.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,An):An.fromBufferAttribute(r,o),An.applyMatrix4(t.matrixWorld),this.expandByPoint(An);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),ks.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),ks.copy(n.boundingBox)),ks.applyMatrix4(t.matrixWorld),this.union(ks)}const s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,An),An.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(cs),Vs.subVectors(this.max,cs),Vi.subVectors(t.a,cs),Wi.subVectors(t.b,cs),Xi.subVectors(t.c,cs),li.subVectors(Wi,Vi),ci.subVectors(Xi,Wi),Si.subVectors(Vi,Xi);let e=[0,-li.z,li.y,0,-ci.z,ci.y,0,-Si.z,Si.y,li.z,0,-li.x,ci.z,0,-ci.x,Si.z,0,-Si.x,-li.y,li.x,0,-ci.y,ci.x,0,-Si.y,Si.x,0];return!Jr(e,Vi,Wi,Xi,Vs)||(e=[1,0,0,0,1,0,0,0,1],!Jr(e,Vi,Wi,Xi,Vs))?!1:(Ws.crossVectors(li,ci),e=[Ws.x,Ws.y,Ws.z],Jr(e,Vi,Wi,Xi,Vs))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,An).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(An).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Kn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Kn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Kn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Kn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Kn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Kn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Kn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Kn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Kn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}}const Kn=[new O,new O,new O,new O,new O,new O,new O,new O],An=new O,ks=new Ui,Vi=new O,Wi=new O,Xi=new O,li=new O,ci=new O,Si=new O,cs=new O,Vs=new O,Ws=new O,yi=new O;function Jr(i,t,e,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){yi.fromArray(i,r);const a=s.x*Math.abs(yi.x)+s.y*Math.abs(yi.y)+s.z*Math.abs(yi.z),l=t.dot(yi),c=e.dot(yi),u=n.dot(yi);if(Math.max(-Math.max(l,c,u),Math.min(l,c,u))>a)return!1}return!0}const We=new O,Xs=new It;let ph=0;class _i extends Di{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:ph++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Nu,this.updateRanges=[],this.gpuType=Pn,this.version=0,this._normalizationScale=t!==void 0?ua(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Xs.fromBufferAttribute(this,e),Xs.applyMatrix3(t),this.setXY(e,Xs.x,Xs.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)We.fromBufferAttribute(this,e),We.applyMatrix3(t),this.setXYZ(e,We.x,We.y,We.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)We.fromBufferAttribute(this,e),We.applyMatrix4(t),this.setXYZ(e,We.x,We.y,We.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)We.fromBufferAttribute(this,e),We.applyNormalMatrix(t),this.setXYZ(e,We.x,We.y,We.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)We.fromBufferAttribute(this,e),We.transformDirection(t),this.setXYZ(e,We.x,We.y,We.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){const e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):mc(t,this.array)}_normalize(t){const e=this._normalizationScale;return e!==void 0?Math.round(t*e):gc(t,this.array)}}class vc extends _i{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class Mc extends _i{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class Re extends _i{constructor(t,e,n){super(new Float32Array(t),e,n)}}const mh=new Ui,us=new O,$r=new O;class Us{constructor(t=new O,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):mh.setFromPoints(t).getCenter(n);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;us.subVectors(t,this.center);const e=us.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(us,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):($r.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(us.copy(t.center).add($r)),this.expandByPoint(us.copy(t.center).sub($r))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}}let gh=0;const Mn=new Le,Kr=new nn,qi=new O,gn=new Ui,hs=new Ui,Ke=new O;class cn extends Di{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:gh++}),this.uuid=Ni(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Uu(t)?Mc:vc)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new fe().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return Mn.makeRotationFromQuaternion(t),this.applyMatrix4(Mn),this}rotateX(t){return Mn.makeRotationX(t),this.applyMatrix4(Mn),this}rotateY(t){return Mn.makeRotationY(t),this.applyMatrix4(Mn),this}rotateZ(t){return Mn.makeRotationZ(t),this.applyMatrix4(Mn),this}translate(t,e,n){return Mn.makeTranslation(t,e,n),this.applyMatrix4(Mn),this}scale(t,e,n){return Mn.makeScale(t,e,n),this.applyMatrix4(Mn),this}lookAt(t){return Kr.lookAt(t),Kr.updateMatrix(),this.applyMatrix4(Kr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(qi).negate(),this.translate(qi.x,qi.y,qi.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let s=0,r=t.length;s<r;s++){const o=t[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Re(n,3))}else{const n=Math.min(t.length,e.count);for(let s=0;s<n;s++){const r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&ce("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ui);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Pe("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new O(-1/0,-1/0,-1/0),new O(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){const r=e[n];gn.setFromBufferAttribute(r),this.morphTargetsRelative?(Ke.addVectors(this.boundingBox.min,gn.min),this.boundingBox.expandByPoint(Ke),Ke.addVectors(this.boundingBox.max,gn.max),this.boundingBox.expandByPoint(Ke)):(this.boundingBox.expandByPoint(gn.min),this.boundingBox.expandByPoint(gn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Pe('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Us);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Pe("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new O,1/0);return}if(t){const n=this.boundingSphere.center;if(gn.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){const a=e[r];hs.setFromBufferAttribute(a),this.morphTargetsRelative?(Ke.addVectors(gn.min,hs.min),gn.expandByPoint(Ke),Ke.addVectors(gn.max,hs.max),gn.expandByPoint(Ke)):(gn.expandByPoint(hs.min),gn.expandByPoint(hs.max))}gn.getCenter(n);let s=0;for(let r=0,o=t.count;r<o;r++)Ke.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(Ke));if(e)for(let r=0,o=e.length;r<o;r++){const a=e[r],l=this.morphTargetsRelative;for(let c=0,u=a.count;c<u;c++)Ke.fromBufferAttribute(a,c),l&&(qi.fromBufferAttribute(t,c),Ke.add(qi)),s=Math.max(s,n.distanceToSquared(Ke))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Pe('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Pe("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,s=e.normal,r=e.uv;let o=this.getAttribute("tangent");(o===void 0||o.count!==n.count)&&(o=new _i(new Float32Array(4*n.count),4),this.setAttribute("tangent",o));const a=[],l=[],c=new Uint8Array(n.count);for(let F=0;F<n.count;F++)a[F]=new O,l[F]=new O;const u=new O,h=new O,f=new O,d=new It,g=new It,M=new It,m=new O,p=new O;function x(F,N,B){c[F]=c[N]=c[B]=1,u.fromBufferAttribute(n,F),h.fromBufferAttribute(n,N),f.fromBufferAttribute(n,B),d.fromBufferAttribute(r,F),g.fromBufferAttribute(r,N),M.fromBufferAttribute(r,B),h.sub(u),f.sub(u),g.sub(d),M.sub(d);const G=1/(g.x*M.y-M.x*g.y);isFinite(G)&&(m.copy(h).multiplyScalar(M.y).addScaledVector(f,-g.y).multiplyScalar(G),p.copy(f).multiplyScalar(g.x).addScaledVector(h,-M.x).multiplyScalar(G),a[F].add(m),a[N].add(m),a[B].add(m),l[F].add(p),l[N].add(p),l[B].add(p))}let E=this.groups;E.length===0&&(E=[{start:0,count:t.count}]);for(let F=0,N=E.length;F<N;++F){const B=E[F],G=B.start,V=B.count;for(let D=G,z=G+V;D<z;D+=3)x(t.getX(D+0),t.getX(D+1),t.getX(D+2))}const v=new O,L=new O,A=new O,_=new O;function T(F){A.fromBufferAttribute(s,F),_.copy(A);const N=a[F];v.copy(N),v.sub(A.multiplyScalar(A.dot(N))).normalize(),L.crossVectors(_,N);const G=L.dot(l[F])<0?-1:1;o.setXYZW(F,v.x,v.y,v.z,G)}for(let F=0,N=n.count;F<N;++F)c[F]&&T(F);this._transformed=!0}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new _i(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let f=0,d=n.count;f<d;f++)n.setXYZ(f,0,0,0);const s=new O,r=new O,o=new O,a=new O,l=new O,c=new O,u=new O,h=new O;if(t)for(let f=0,d=t.count;f<d;f+=3){const g=t.getX(f+0),M=t.getX(f+1),m=t.getX(f+2);s.fromBufferAttribute(e,g),r.fromBufferAttribute(e,M),o.fromBufferAttribute(e,m),u.subVectors(o,r),h.subVectors(s,r),u.cross(h),a.fromBufferAttribute(n,g),l.fromBufferAttribute(n,M),c.fromBufferAttribute(n,m),a.add(u),l.add(u),c.add(u),n.setXYZ(g,a.x,a.y,a.z),n.setXYZ(M,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let f=0,d=e.count;f<d;f+=3)s.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),o.fromBufferAttribute(e,f+2),u.subVectors(o,r),h.subVectors(s,r),u.cross(h),n.setXYZ(f+0,u.x,u.y,u.z),n.setXYZ(f+1,u.x,u.y,u.z),n.setXYZ(f+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Ke.fromBufferAttribute(t,e),Ke.normalize(),t.setXYZ(e,Ke.x,Ke.y,Ke.z)}toNonIndexed(){function t(a,l){const c=a.array,u=a.itemSize,h=a.normalized,f=new c.constructor(l.length*u);let d=0,g=0;for(let M=0,m=l.length;M<m;M++){a.isInterleavedBufferAttribute?d=l[M]*a.data.stride+a.offset:d=l[M]*u;for(let p=0;p<u;p++)f[g++]=c[d++]}return new _i(f,u,h)}if(this.index===null)return ce("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new cn,n=this.index.array,s=this.attributes;for(const a in s){const l=s[a],c=t(l,n);e.setAttribute(a,c)}const r=this.morphAttributes;for(const a in r){const l=[],c=r[a];for(let u=0,h=c.length;u<h;u++){const f=c[u],d=t(f,n);l.push(d)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;const o=this.groups;for(let a=0,l=o.length;a<l;a++){const c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const l in n){const c=n[l];t.data.attributes[l]=c.toJSON(t.data)}const s={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],u=[];for(let h=0,f=c.length;h<f;h++){const d=c[h];u.push(d.toJSON(t.data))}u.length>0&&(s[l]=u,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);const o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));const a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone());const s=t.attributes;for(const c in s){const u=s[c];this.setAttribute(c,u.clone(e))}const r=t.morphAttributes;for(const c in r){const u=[],h=r[c];for(let f=0,d=h.length;f<d;f++)u.push(h[f].clone(e));this.morphAttributes[c]=u}this.morphTargetsRelative=t.morphTargetsRelative;const o=t.groups;for(let c=0,u=o.length;c<u;c++){const h=o[c];this.addGroup(h.start,h.count,h.materialIndex)}const a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Qr=new O,_h=new O,xh=new fe;class fi{constructor(t=new O(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const s=Qr.subVectors(n,e).cross(_h.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){const s=t.delta(Qr),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const o=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(o<0||o>1)?null:e.copy(t.start).addScaledVector(s,o)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||xh.getNormalMatrix(t),s=this.coplanarPoint(Qr).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}}let vh=0;class Fs extends Di{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:vh++}),this.uuid=Ni(),this.name="",this.type="Material",this.blending=Ms,this.side=Ci,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Zl,this.blendDst=Jl,this.blendEquation=Ki,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ae(0,0,0),this.blendAlpha=0,this.depthFunc=ws,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Ru,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Nr,this.stencilZFail=Nr,this.stencilZPass=Nr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){ce(`Material: parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){ce(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){const o=[];for(const a in r){const l=r[a];delete l.metadata,o.push(l)}return o}if(e){const r=s(t.textures),o=s(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new Ae().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new fi().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new It().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new It().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}}const Qn=new O,jr=new O,qs=new O,Ys=new O;class Sc{constructor(t=new O,e=new O(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Qn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=Qn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Qn.copy(this.origin).addScaledVector(this.direction,e),Qn.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){jr.copy(t).add(e).multiplyScalar(.5),qs.copy(e).sub(t).normalize(),Ys.copy(this.origin).sub(jr);const r=t.distanceTo(e)*.5,o=-this.direction.dot(qs),a=Ys.dot(this.direction),l=-Ys.dot(qs),c=Ys.lengthSq(),u=Math.abs(1-o*o);let h,f,d,g;if(u>0)if(h=o*l-a,f=o*a-l,g=r*u,h>=0)if(f>=-g)if(f<=g){const M=1/u;h*=M,f*=M,d=h*(h+o*f+2*a)+f*(o*h+f+2*l)+c}else f=r,h=Math.max(0,-(o*f+a)),d=-h*h+f*(f+2*l)+c;else f=-r,h=Math.max(0,-(o*f+a)),d=-h*h+f*(f+2*l)+c;else f<=-g?(h=Math.max(0,-(-o*r+a)),f=h>0?-r:Math.min(Math.max(-r,-l),r),d=-h*h+f*(f+2*l)+c):f<=g?(h=0,f=Math.min(Math.max(-r,-l),r),d=f*(f+2*l)+c):(h=Math.max(0,-(o*r+a)),f=h>0?r:Math.min(Math.max(-r,-l),r),d=-h*h+f*(f+2*l)+c);else f=o>0?-r:r,h=Math.max(0,-(o*f+a)),d=-h*h+f*(f+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(jr).addScaledVector(qs,f),d}intersectSphere(t,e){if(t.radius<0)return null;Qn.subVectors(t.center,this.origin);const n=Qn.dot(this.direction),s=Qn.dot(Qn)-n*n,r=t.radius*t.radius;if(s>r)return null;const o=Math.sqrt(r-s),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,o,a,l;const c=1/this.direction.x,u=1/this.direction.y,h=1/this.direction.z,f=this.origin;return c>=0?(n=(t.min.x-f.x)*c,s=(t.max.x-f.x)*c):(n=(t.max.x-f.x)*c,s=(t.min.x-f.x)*c),u>=0?(r=(t.min.y-f.y)*u,o=(t.max.y-f.y)*u):(r=(t.max.y-f.y)*u,o=(t.min.y-f.y)*u),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),h>=0?(a=(t.min.z-f.z)*h,l=(t.max.z-f.z)*h):(a=(t.max.z-f.z)*h,l=(t.min.z-f.z)*h),n>l||a>s)||((a>n||n!==n)&&(n=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,Qn)!==null}intersectTriangle(t,e,n,s,r){const o=this.origin,a=this.direction,l=a.x,c=a.y,u=a.z,h=t.x-o.x,f=t.y-o.y,d=t.z-o.z,g=e.x-o.x,M=e.y-o.y,m=e.z-o.z,p=n.x-o.x,x=n.y-o.y,E=n.z-o.z,v=Math.abs(l),L=Math.abs(c),A=Math.abs(u);let _,T,F,N,B,G,V,D,z,K,q,pt;if(v>=L&&v>=A?(F=l,G=h,z=g,pt=p,l>=0?(_=c,T=u,N=f,B=d,V=M,D=m,K=x,q=E):(_=u,T=c,N=d,B=f,V=m,D=M,K=E,q=x)):L>=A?(F=c,G=f,z=M,pt=x,c>=0?(_=u,T=l,N=d,B=h,V=m,D=g,K=E,q=p):(_=l,T=u,N=h,B=d,V=g,D=m,K=p,q=E)):(F=u,G=d,z=m,pt=E,u>=0?(_=l,T=c,N=h,B=f,V=g,D=M,K=p,q=x):(_=c,T=l,N=f,B=h,V=M,D=g,K=x,q=p)),F===0)return null;const et=_/F,ut=T/F,dt=1/F,zt=N-et*G,$t=B-ut*G,ot=V-et*z,At=D-ut*z,Bt=K-et*pt,mt=q-ut*pt,gt=Bt*At-mt*ot,Gt=zt*mt-$t*Bt,Nt=ot*$t-At*zt;if(s){if(gt<0||Gt<0||Nt<0)return null}else if((gt<0||Gt<0||Nt<0)&&(gt>0||Gt>0||Nt>0))return null;const Wt=gt+Gt+Nt;if(Wt===0)return null;const Xt=dt*(gt*G+Gt*z+Nt*pt);return(Wt>0?Xt<0:Xt>0)?null:this.at(Xt/Wt,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Ue extends Fs{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ae(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new yn,this.combine=$l,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const Za=new Le,Ei=new Sc,Zs=new Us,Ja=new O,Js=new O,$s=new O,Ks=new O,to=new O,Qs=new O,$a=new O,js=new O;class Qt extends nn{constructor(t=new cn,e=new Ue){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){const n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;e.fromBufferAttribute(s,t);const a=this.morphTargetInfluences;if(r&&a){Qs.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const u=a[l],h=r[l];u!==0&&(to.fromBufferAttribute(h,t),o?Qs.addScaledVector(to,u):Qs.addScaledVector(to.sub(e),u))}e.add(Qs)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){const n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Zs.copy(n.boundingSphere),Zs.applyMatrix4(r),Ei.copy(t.ray).recast(t.near),!(Zs.containsPoint(Ei.origin)===!1&&(Ei.intersectSphere(Zs,Ja)===null||Ei.origin.distanceToSquared(Ja)>(t.far-t.near)**2))&&(Za.copy(r).invert(),Ei.copy(t.ray).applyMatrix4(Za),!(n.boundingBox!==null&&Ei.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Ei)))}_computeIntersections(t,e,n){let s;const r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,u=r.attributes.uv1,h=r.attributes.normal,f=r.groups,d=r.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,M=f.length;g<M;g++){const m=f[g],p=o[m.materialIndex],x=Math.max(m.start,d.start),E=Math.min(a.count,Math.min(m.start+m.count,d.start+d.count));for(let v=x,L=E;v<L;v+=3){const A=a.getX(v),_=a.getX(v+1),T=a.getX(v+2);s=tr(this,p,t,n,c,u,h,A,_,T),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{const g=Math.max(0,d.start),M=Math.min(a.count,d.start+d.count);for(let m=g,p=M;m<p;m+=3){const x=a.getX(m),E=a.getX(m+1),v=a.getX(m+2);s=tr(this,o,t,n,c,u,h,x,E,v),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let g=0,M=f.length;g<M;g++){const m=f[g],p=o[m.materialIndex],x=Math.max(m.start,d.start),E=Math.min(l.count,Math.min(m.start+m.count,d.start+d.count));for(let v=x,L=E;v<L;v+=3){const A=v,_=v+1,T=v+2;s=tr(this,p,t,n,c,u,h,A,_,T),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{const g=Math.max(0,d.start),M=Math.min(l.count,d.start+d.count);for(let m=g,p=M;m<p;m+=3){const x=m,E=m+1,v=m+2;s=tr(this,o,t,n,c,u,h,x,E,v),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}}function Mh(i,t,e,n,s,r,o,a){let l;if(t.side===an?l=n.intersectTriangle(o,r,s,!0,a):l=n.intersectTriangle(s,r,o,t.side===Ci,a),l===null)return null;js.copy(a),js.applyMatrix4(i.matrixWorld);const c=e.ray.origin.distanceTo(js);return c<e.near||c>e.far?null:{distance:c,point:js.clone(),object:i}}function tr(i,t,e,n,s,r,o,a,l,c){i.getVertexPosition(a,Js),i.getVertexPosition(l,$s),i.getVertexPosition(c,Ks);const u=Mh(i,t,e,n,Js,$s,Ks,$a);if(u){const h=new O;Cn.getBarycoord($a,Js,$s,Ks,h),s&&(u.uv=Cn.getInterpolatedAttribute(s,a,l,c,h,new It)),r&&(u.uv1=Cn.getInterpolatedAttribute(r,a,l,c,h,new It)),o&&(u.normal=Cn.getInterpolatedAttribute(o,a,l,c,h,new O),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));const f={a,b:l,c,normal:new O,materialIndex:0};Cn.getNormal(Js,$s,Ks,f.normal),u.face=f,u.barycoord=h}return u}class yc extends en{constructor(t=null,e=1,n=1,s,r,o,a,l,c=tn,u=tn,h,f){super(null,o,a,l,c,u,s,r,h,f),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Ka extends _i{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const Yi=new Le,Qa=new Le,er=[],ja=new Ui,Sh=new Le,fs=new Qt,ds=new Us;class Ec extends Qt{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Ka(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Sh)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Ui),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Yi),ja.copy(t.boundingBox).applyMatrix4(Yi),this.boundingBox.union(ja)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Us),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Yi),ds.copy(t.boundingSphere).applyMatrix4(Yi),this.boundingSphere.union(ds)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=t*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(t,e){const n=this.matrixWorld,s=this.count;if(fs.geometry=this.geometry,fs.material=this.material,fs.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ds.copy(this.boundingSphere),ds.applyMatrix4(n),t.ray.intersectsSphere(ds)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Yi),Qa.multiplyMatrices(n,Yi),fs.matrixWorld=Qa,fs.raycast(t,er);for(let o=0,a=er.length;o<a;o++){const l=er[o];l.instanceId=r,l.object=this,e.push(l)}er.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new Ka(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){const n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new yc(new Float32Array(s*this.count),s,this.count,ra,Pn));const r=this.morphTexture.source.data.data;let o=0;for(let c=0;c<n.length;c++)o+=n[c];const a=this.geometry.morphTargetsRelative?1:1-o,l=s*t;return r[l]=a,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const Ti=new Us,yh=new It(.5,.5),nr=new O;class Ls{constructor(t=new fi,e=new fi,n=new fi,s=new fi,r=new fi,o=new fi){this.planes=[t,e,n,s,r,o]}set(t,e,n,s,r,o){const a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Ln,n=!1){const s=this.planes,r=t.elements,o=r[0],a=r[1],l=r[2],c=r[3],u=r[4],h=r[5],f=r[6],d=r[7],g=r[8],M=r[9],m=r[10],p=r[11],x=r[12],E=r[13],v=r[14],L=r[15];if(s[0].setComponents(c-o,d-u,p-g,L-x).normalize(),s[1].setComponents(c+o,d+u,p+g,L+x).normalize(),s[2].setComponents(c+a,d+h,p+M,L+E).normalize(),s[3].setComponents(c-a,d-h,p-M,L-E).normalize(),n)s[4].setComponents(l,f,m,v).normalize(),s[5].setComponents(c-l,d-f,p-m,L-v).normalize();else if(s[4].setComponents(c-l,d-f,p-m,L-v).normalize(),e===Ln)s[5].setComponents(c+l,d+f,p+m,L+v).normalize();else if(e===Rs)s[5].setComponents(l,f,m,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Ti.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Ti.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Ti)}intersectsSprite(t){Ti.center.set(0,0,0);const e=yh.distanceTo(t.center);return Ti.radius=.7071067811865476+e,Ti.applyMatrix4(t.matrixWorld),this.intersectsSphere(Ti)}intersectsSphere(t){const e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const s=e[n];if(nr.x=s.normal.x>0?t.max.x:t.min.x,nr.y=s.normal.y>0?t.max.y:t.min.y,nr.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(nr)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}const tl=new Le;class pa{constructor(){this.coordinateSystem=Ln,this._frustums=[],this._count=0}setFromArrayCamera(t){const e=t.cameras,n=this._frustums;for(let s=0;s<e.length;s++){const r=e[s];tl.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new Ls),n[s].setFromProjectionMatrix(tl,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){const e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){const e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){const e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){const e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){const e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;const e=this._frustums,n=t._frustums;for(let s=0;s<t._count;s++)e[s]===void 0&&(e[s]=new Ls),e[s].copy(n[s]);return this._count=t._count,this}clone(){return new pa().copy(this)}}class Tc extends en{constructor(t=[],e=es,n,s,r,o,a,l,c,u){super(t,e,n,s,r,o,a,l,c,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class Qe extends en{constructor(t,e,n,s,r,o,a,l,c){super(t,e,n,s,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class is extends en{constructor(t,e,n=Wn,s,r,o,a=tn,l=tn,c,u=xi,h=1){if(u!==xi&&u!==mi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");const f={width:t,height:e,depth:h};super(f,s,r,o,a,l,u,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new ha(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}}class wc extends is{constructor(t,e=Wn,n=es,s,r,o=tn,a=tn,l,c=xi){const u={width:t,height:t,depth:1},h=[u,u,u,u,u,u];super(t,t,e,n,s,r,o,a,l,c),this.image=h,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}}class bc extends en{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}}class si extends cn{constructor(t=1,e=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};const a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);const l=[],c=[],u=[],h=[];let f=0,d=0;g("z","y","x",-1,-1,n,e,t,o,r,0),g("z","y","x",1,-1,n,e,-t,o,r,1),g("x","z","y",1,1,t,n,e,s,o,2),g("x","z","y",1,-1,t,n,-e,s,o,3),g("x","y","z",1,-1,t,e,n,s,r,4),g("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new Re(c,3)),this.setAttribute("normal",new Re(u,3)),this.setAttribute("uv",new Re(h,2));function g(M,m,p,x,E,v,L,A,_,T,F){const N=v/_,B=L/T,G=v/2,V=L/2,D=A/2,z=_+1,K=T+1;let q=0,pt=0;const et=new O;for(let ut=0;ut<K;ut++){const dt=ut*B-V;for(let zt=0;zt<z;zt++){const $t=zt*N-G;et[M]=$t*x,et[m]=dt*E,et[p]=D,c.push(et.x,et.y,et.z),et[M]=0,et[m]=0,et[p]=A>0?1:-1,u.push(et.x,et.y,et.z),h.push(zt/_),h.push(1-ut/T),q+=1}}for(let ut=0;ut<T;ut++)for(let dt=0;dt<_;dt++){const zt=f+dt+z*ut,$t=f+dt+z*(ut+1),ot=f+(dt+1)+z*(ut+1),At=f+(dt+1)+z*ut;l.push(zt,$t,At),l.push($t,ot,At),pt+=6}a.addGroup(d,pt,F),d+=pt,f+=q}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new si(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}class ss extends cn{constructor(t=1,e=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:s},e=Math.max(3,e);const r=[],o=[],a=[],l=[],c=new O,u=new It;o.push(0,0,0),a.push(0,0,1),l.push(.5,.5);for(let h=0,f=3;h<=e;h++,f+=3){const d=n+h/e*s;c.x=t*Math.cos(d),c.y=t*Math.sin(d),o.push(c.x,c.y,c.z),a.push(0,0,1),u.x=(o[f]/t+1)/2,u.y=(o[f+1]/t+1)/2,l.push(u.x,u.y)}for(let h=1;h<=e;h++)r.push(h,h+1,0);this.setIndex(r),this.setAttribute("position",new Re(o,3)),this.setAttribute("normal",new Re(a,3)),this.setAttribute("uv",new Re(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ss(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class Rn extends cn{constructor(t=1,e=1,n=1,s=32,r=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:l};const c=this;s=Math.floor(s),r=Math.floor(r);const u=[],h=[],f=[],d=[];let g=0;const M=[],m=n/2;let p=0;x(),o===!1&&(t>0&&E(!0),e>0&&E(!1)),this.setIndex(u),this.setAttribute("position",new Re(h,3)),this.setAttribute("normal",new Re(f,3)),this.setAttribute("uv",new Re(d,2));function x(){const v=new O,L=new O;let A=0;const _=(e-t)/n;for(let T=0;T<=r;T++){const F=[],N=T/r,B=N*(e-t)+t;for(let G=0;G<=s;G++){const V=G/s,D=V*l+a,z=Math.sin(D),K=Math.cos(D);L.x=B*z,L.y=-N*n+m,L.z=B*K,h.push(L.x,L.y,L.z),v.set(z,_,K).normalize(),f.push(v.x,v.y,v.z),d.push(V,1-N),F.push(g++)}M.push(F)}for(let T=0;T<s;T++)for(let F=0;F<r;F++){const N=M[F][T],B=M[F+1][T],G=M[F+1][T+1],V=M[F][T+1];(t>0||F!==0)&&(u.push(N,B,V),A+=3),(e>0||F!==r-1)&&(u.push(B,G,V),A+=3)}c.addGroup(p,A,0),p+=A}function E(v){const L=g,A=new It,_=new O;let T=0;const F=v===!0?t:e,N=v===!0?1:-1;for(let G=1;G<=s;G++)h.push(0,m*N,0),f.push(0,N,0),d.push(.5,.5),g++;const B=g;for(let G=0;G<=s;G++){const D=G/s*l+a,z=Math.cos(D),K=Math.sin(D);_.x=F*K,_.y=m*N,_.z=F*z,h.push(_.x,_.y,_.z),f.push(0,N,0),A.x=z*.5+.5,A.y=K*.5*N+.5,d.push(A.x,A.y),g++}for(let G=0;G<s;G++){const V=L+G,D=B+G;v===!0?u.push(D,D+1,V):u.push(D+1,D,V),T+=3}c.addGroup(p,T,v===!0?1:2),p+=T}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Rn(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class ts extends Rn{constructor(t=1,e=1,n=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,t,e,n,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(t){return new ts(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class ma extends cn{constructor(t=[],e=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:s};const r=[],o=[];a(s),c(n),u(),this.setAttribute("position",new Re(r,3)),this.setAttribute("normal",new Re(r.slice(),3)),this.setAttribute("uv",new Re(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(x){const E=new O,v=new O,L=new O;for(let A=0;A<e.length;A+=3)d(e[A+0],E),d(e[A+1],v),d(e[A+2],L),l(E,v,L,x)}function l(x,E,v,L){const A=L+1,_=[];for(let T=0;T<=A;T++){_[T]=[];const F=x.clone().lerp(v,T/A),N=E.clone().lerp(v,T/A),B=A-T;for(let G=0;G<=B;G++)G===0&&T===A?_[T][G]=F:_[T][G]=F.clone().lerp(N,G/B)}for(let T=0;T<A;T++)for(let F=0;F<2*(A-T)-1;F++){const N=Math.floor(F/2);F%2===0?(f(_[T][N+1]),f(_[T+1][N]),f(_[T][N])):(f(_[T][N+1]),f(_[T+1][N+1]),f(_[T+1][N]))}}function c(x){const E=new O;for(let v=0;v<r.length;v+=3)E.x=r[v+0],E.y=r[v+1],E.z=r[v+2],E.normalize().multiplyScalar(x),r[v+0]=E.x,r[v+1]=E.y,r[v+2]=E.z}function u(){const x=new O;for(let E=0;E<r.length;E+=3){x.x=r[E+0],x.y=r[E+1],x.z=r[E+2];const v=m(x)/2/Math.PI+.5,L=p(x)/Math.PI+.5;o.push(v,1-L)}g(),h()}function h(){for(let x=0;x<o.length;x+=6){const E=o[x+0],v=o[x+2],L=o[x+4],A=Math.max(E,v,L),_=Math.min(E,v,L);A>.9&&_<.1&&(E<.2&&(o[x+0]+=1),v<.2&&(o[x+2]+=1),L<.2&&(o[x+4]+=1))}}function f(x){r.push(x.x,x.y,x.z)}function d(x,E){const v=x*3;E.x=t[v+0],E.y=t[v+1],E.z=t[v+2]}function g(){const x=new O,E=new O,v=new O,L=new O,A=new It,_=new It,T=new It;for(let F=0,N=0;F<r.length;F+=9,N+=6){x.set(r[F+0],r[F+1],r[F+2]),E.set(r[F+3],r[F+4],r[F+5]),v.set(r[F+6],r[F+7],r[F+8]),A.set(o[N+0],o[N+1]),_.set(o[N+2],o[N+3]),T.set(o[N+4],o[N+5]),L.copy(x).add(E).add(v).divideScalar(3);const B=m(L);M(A,N+0,x,B),M(_,N+2,E,B),M(T,N+4,v,B)}}function M(x,E,v,L){L<0&&x.x===1&&(o[E]=x.x-1),v.x===0&&v.z===0&&(o[E]=L/2/Math.PI+.5)}function m(x){return Math.atan2(x.z,-x.x)}function p(x){return Math.atan2(-x.y,Math.sqrt(x.x*x.x+x.z*x.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ma(t.vertices,t.indices,t.radius,t.detail)}}class qn{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){ce("Curve: .getPoint() not implemented.")}getPointAt(t,e){const n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let n,s=this.getPoint(0),r=0;e.push(0);for(let o=1;o<=t;o++)n=this.getPoint(o/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){const n=this.getLengths();let s=0;const r=n.length;let o;e?o=e:o=t*n[r-1];let a=0,l=r-1,c;for(;a<=l;)if(s=Math.floor(a+(l-a)/2),c=n[s]-o,c<0)a=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===o)return s/(r-1);const u=n[s],f=n[s+1]-u,d=(o-u)/f;return(s+d)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);const o=this.getPoint(s),a=this.getPoint(r),l=e||(o.isVector2?new It:new O);return l.copy(a).sub(o).normalize(),l}getTangentAt(t,e){const n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){const n=new O,s=[],r=[],o=[],a=new O,l=new Le;for(let d=0;d<=t;d++){const g=d/t;s[d]=this.getTangentAt(g,new O)}r[0]=new O,o[0]=new O;let c=Number.MAX_VALUE;const u=Math.abs(s[0].x),h=Math.abs(s[0].y),f=Math.abs(s[0].z);u<=c&&(c=u,n.set(1,0,0)),h<=c&&(c=h,n.set(0,1,0)),f<=c&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let d=1;d<=t;d++){if(r[d]=r[d-1].clone(),o[d]=o[d-1].clone(),a.crossVectors(s[d-1],s[d]),a.length()>Number.EPSILON){a.normalize();const g=Math.acos(ve(s[d-1].dot(s[d]),-1,1));r[d].applyMatrix4(l.makeRotationAxis(a,g))}o[d].crossVectors(s[d],r[d])}if(e===!0){let d=Math.acos(ve(r[0].dot(r[t]),-1,1));d/=t,s[0].dot(a.crossVectors(r[0],r[t]))>0&&(d=-d);for(let g=1;g<=t;g++)r[g].applyMatrix4(l.makeRotationAxis(s[g],d*g)),o[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){const t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}}class ga extends qn{constructor(t=0,e=0,n=1,s=1,r=0,o=Math.PI*2,a=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=l}getPoint(t,e=new It){const n=e,s=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);const a=this.aStartAngle+t*r;let l=this.aX+this.xRadius*Math.cos(a),c=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){const u=Math.cos(this.aRotation),h=Math.sin(this.aRotation),f=l-this.aX,d=c-this.aY;l=f*u-d*h+this.aX,c=f*h+d*u+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class Eh extends ga{constructor(t,e,n,s,r,o){super(t,e,n,n,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}}function _a(){let i=0,t=0,e=0,n=0;function s(r,o,a,l){i=r,t=a,e=-3*r+3*o-2*a-l,n=2*r-2*o+a+l}return{initCatmullRom:function(r,o,a,l,c){s(o,a,c*(a-r),c*(l-o))},initNonuniformCatmullRom:function(r,o,a,l,c,u,h){let f=(o-r)/c-(a-r)/(c+u)+(a-o)/u,d=(a-o)/u-(l-o)/(u+h)+(l-a)/h;f*=u,d*=u,s(o,a,f,d)},calc:function(r){const o=r*r,a=o*r;return i+t*r+e*o+n*a}}}const el=new O,nl=new O,eo=new _a,no=new _a,io=new _a;class Ai extends qn{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new O){const n=e,s=this.points,r=s.length,o=(r-(this.closed?0:1))*t;let a=Math.floor(o),l=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:l===0&&a===r-1&&(a=r-2,l=1);let c,u;this.closed||a>0?c=s[(a-1)%r]:(nl.subVectors(s[0],s[1]).add(s[0]),c=nl);const h=s[a%r],f=s[(a+1)%r];if(this.closed||a+2<r?u=s[(a+2)%r]:(el.subVectors(s[r-1],s[r-2]).add(s[r-1]),u=el),this.curveType==="centripetal"||this.curveType==="chordal"){const d=this.curveType==="chordal"?.5:.25;let g=Math.pow(c.distanceToSquared(h),d),M=Math.pow(h.distanceToSquared(f),d),m=Math.pow(f.distanceToSquared(u),d);M<1e-4&&(M=1),g<1e-4&&(g=M),m<1e-4&&(m=M),eo.initNonuniformCatmullRom(c.x,h.x,f.x,u.x,g,M,m),no.initNonuniformCatmullRom(c.y,h.y,f.y,u.y,g,M,m),io.initNonuniformCatmullRom(c.z,h.z,f.z,u.z,g,M,m)}else this.curveType==="catmullrom"&&(eo.initCatmullRom(c.x,h.x,f.x,u.x,this.tension),no.initCatmullRom(c.y,h.y,f.y,u.y,this.tension),io.initCatmullRom(c.z,h.z,f.z,u.z,this.tension));return n.set(eo.calc(l),no.calc(l),io.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(new O().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function il(i,t,e,n,s){const r=(n-t)*.5,o=(s-e)*.5,a=i*i,l=i*a;return(2*e-2*n+r+o)*l+(-3*e+3*n-2*r-o)*a+r*i+e}function Th(i,t){const e=1-i;return e*e*t}function wh(i,t){return 2*(1-i)*i*t}function bh(i,t){return i*i*t}function Es(i,t,e,n){return Th(i,t)+wh(i,e)+bh(i,n)}function Ah(i,t){const e=1-i;return e*e*e*t}function Rh(i,t){const e=1-i;return 3*e*e*i*t}function Ch(i,t){return 3*(1-i)*i*i*t}function Ph(i,t){return i*i*i*t}function Ts(i,t,e,n,s){return Ah(i,t)+Rh(i,e)+Ch(i,n)+Ph(i,s)}class Ac extends qn{constructor(t=new It,e=new It,n=new It,s=new It){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new It){const n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Ts(t,s.x,r.x,o.x,a.x),Ts(t,s.y,r.y,o.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class Lh extends qn{constructor(t=new O,e=new O,n=new O,s=new O){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new O){const n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Ts(t,s.x,r.x,o.x,a.x),Ts(t,s.y,r.y,o.y,a.y),Ts(t,s.z,r.z,o.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class Rc extends qn{constructor(t=new It,e=new It){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new It){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new It){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Ih extends qn{constructor(t=new O,e=new O){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new O){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new O){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Cc extends qn{constructor(t=new It,e=new It,n=new It){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new It){const n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(Es(t,s.x,r.x,o.x),Es(t,s.y,r.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class xa extends qn{constructor(t=new O,e=new O,n=new O){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new O){const n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(Es(t,s.x,r.x,o.x),Es(t,s.y,r.y,o.y),Es(t,s.z,r.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Pc extends qn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new It){const n=e,s=this.points,r=(s.length-1)*t,o=Math.floor(r),a=r-o,l=s[o===0?o:o-1],c=s[o],u=s[o>s.length-2?s.length-1:o+1],h=s[o>s.length-3?s.length-1:o+2];return n.set(il(a,l.x,c.x,u.x,h.x),il(a,l.y,c.y,u.y,h.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(new It().fromArray(s))}return this}}var Er=Object.freeze({__proto__:null,ArcCurve:Eh,CatmullRomCurve3:Ai,CubicBezierCurve:Ac,CubicBezierCurve3:Lh,EllipseCurve:ga,LineCurve:Rc,LineCurve3:Ih,QuadraticBezierCurve:Cc,QuadraticBezierCurve3:xa,SplineCurve:Pc});class Dh extends qn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Er[n](e,t))}return this}getPoint(t,e){const n=t*this.getLength(),s=this.getCurveLengths();let r=0;for(;r<s.length;){if(s[r]>=n){const o=s[r]-n,a=this.curves[r],l=a.getLength(),c=l===0?0:1-o/l;return a.getPointAt(c,e)}r++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let n=0,s=this.curves.length;n<s;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let n;for(let s=0,r=this.curves;s<r.length;s++){const o=r[s],a=o.isEllipseCurve?t*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?t*o.points.length:t,l=o.getPoints(a);for(let c=0;c<l.length;c++){const u=l[c];n&&n.equals(u)||(e.push(u),n=u)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this.cacheLengths=null,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){const s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const s=t.curves[e];this.curves.push(new Er[s.type]().fromJSON(s))}return this.cacheLengths=null,this}}class sl extends Dh{constructor(t){super(),this.type="Path",this.currentPoint=new It,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const n=new Rc(this.currentPoint.clone(),new It(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,s){const r=new Cc(this.currentPoint.clone(),new It(t,e),new It(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(t,e,n,s,r,o){const a=new Ac(this.currentPoint.clone(),new It(t,e),new It(n,s),new It(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),n=new Pc(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,s,r,o){const a=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+a,e+l,n,s,r,o),this}absarc(t,e,n,s,r,o){return this.absellipse(t,e,n,n,s,r,o),this}ellipse(t,e,n,s,r,o,a,l){const c=this.currentPoint.x,u=this.currentPoint.y;return this.absellipse(t+c,e+u,n,s,r,o,a,l),this}absellipse(t,e,n,s,r,o,a,l){const c=new ga(t,e,n,s,r,o,a,l);if(this.curves.length>0){const h=c.getPoint(0);h.equals(this.currentPoint)||this.lineTo(h.x,h.y)}this.curves.push(c);const u=c.getPoint(1);return this.currentPoint.copy(u),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class Tr extends sl{constructor(t){super(t),this.uuid=Ni(),this.type="Shape",this.holes=[]}getPointsHoles(t){const e=[];for(let n=0,s=this.holes.length;n<s;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){const s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const s=t.holes[e];this.holes.push(new sl().fromJSON(s))}return this}}function Nh(i,t,e=2){const n=t&&t.length,s=n?t[0]*e:i.length;let r=Lc(i,0,s,e,!0);const o=[];if(!r||r.next===r.prev)return o;let a,l,c;if(n&&(r=zh(i,t,r,e)),i.length>80*e){a=i[0],l=i[1];let u=a,h=l;for(let f=e;f<s;f+=e){const d=i[f],g=i[f+1];d<a&&(a=d),g<l&&(l=g),d>u&&(u=d),g>h&&(h=g)}c=Math.max(u-a,h-l),c=c!==0?32767/c:0}return Is(r,o,e,a,l,c,0),o}function Lc(i,t,e,n,s){let r;if(s===$h(i,t,e,n)>0)for(let o=t;o<e;o+=n)r=rl(o/n|0,i[o],i[o+1],r);else for(let o=e-n;o>=t;o-=n)r=rl(o/n|0,i[o],i[o+1],r);return r&&rs(r,r.next)&&(Ns(r),r=r.next),r}function Li(i,t){if(!i)return i;t||(t=i);let e=i,n;do if(n=!1,!e.steiner&&(rs(e,e.next)||ke(e.prev,e,e.next)===0)){if(Ns(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function Is(i,t,e,n,s,r,o){if(!i)return;!o&&r&&Wh(i,n,s,r);let a=i;for(;i.prev!==i.next;){const l=i.prev,c=i.next;if(r?Fh(i,n,s,r):Uh(i)){t.push(l.i,i.i,c.i),Ns(i),i=c.next,a=c.next;continue}if(i=c,i===a){o?o===1?(i=Oh(Li(i),t),Is(i,t,e,n,s,r,2)):o===2&&Bh(i,t,e,n,s,r):Is(Li(i),t,e,n,s,r,1);break}}}function Uh(i){const t=i.prev,e=i,n=i.next;if(ke(t,e,n)>=0)return!1;const s=t.x,r=e.x,o=n.x,a=t.y,l=e.y,c=n.y,u=Math.min(s,r,o),h=Math.min(a,l,c),f=Math.max(s,r,o),d=Math.max(a,l,c);let g=n.next;for(;g!==t;){if(g.x>=u&&g.x<=f&&g.y>=h&&g.y<=d&&_s(s,a,r,l,o,c,g.x,g.y)&&ke(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function Fh(i,t,e,n){const s=i.prev,r=i,o=i.next;if(ke(s,r,o)>=0)return!1;const a=s.x,l=r.x,c=o.x,u=s.y,h=r.y,f=o.y,d=Math.min(a,l,c),g=Math.min(u,h,f),M=Math.max(a,l,c),m=Math.max(u,h,f),p=Zo(d,g,t,e,n),x=Zo(M,m,t,e,n);let E=i.prevZ,v=i.nextZ;for(;E&&E.z>=p&&v&&v.z<=x;){if(E.x>=d&&E.x<=M&&E.y>=g&&E.y<=m&&E!==s&&E!==o&&_s(a,u,l,h,c,f,E.x,E.y)&&ke(E.prev,E,E.next)>=0||(E=E.prevZ,v.x>=d&&v.x<=M&&v.y>=g&&v.y<=m&&v!==s&&v!==o&&_s(a,u,l,h,c,f,v.x,v.y)&&ke(v.prev,v,v.next)>=0))return!1;v=v.nextZ}for(;E&&E.z>=p;){if(E.x>=d&&E.x<=M&&E.y>=g&&E.y<=m&&E!==s&&E!==o&&_s(a,u,l,h,c,f,E.x,E.y)&&ke(E.prev,E,E.next)>=0)return!1;E=E.prevZ}for(;v&&v.z<=x;){if(v.x>=d&&v.x<=M&&v.y>=g&&v.y<=m&&v!==s&&v!==o&&_s(a,u,l,h,c,f,v.x,v.y)&&ke(v.prev,v,v.next)>=0)return!1;v=v.nextZ}return!0}function Oh(i,t){let e=i;do{const n=e.prev,s=e.next.next;!rs(n,s)&&Dc(n,e,e.next,s)&&Ds(n,s)&&Ds(s,n)&&(t.push(n.i,e.i,s.i),Ns(e),Ns(e.next),e=i=s),e=e.next}while(e!==i);return Li(e)}function Bh(i,t,e,n,s,r){let o=i;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&Yh(o,a)){let l=Nc(o,a);o=Li(o,o.next),l=Li(l,l.next),Is(o,t,e,n,s,r,0),Is(l,t,e,n,s,r,0);return}a=a.next}o=o.next}while(o!==i)}function zh(i,t,e,n){const s=[];for(let r=0,o=t.length;r<o;r++){const a=t[r]*n,l=r<o-1?t[r+1]*n:i.length,c=Lc(i,a,l,n,!1);c===c.next&&(c.steiner=!0),s.push(qh(c))}s.sort(Gh);for(let r=0;r<s.length;r++)e=Hh(s[r],e);return e}function Gh(i,t){let e=i.x-t.x;if(e===0&&(e=i.y-t.y,e===0)){const n=(i.next.y-i.y)/(i.next.x-i.x),s=(t.next.y-t.y)/(t.next.x-t.x);e=n-s}return e}function Hh(i,t){const e=kh(i,t);if(!e)return t;const n=Nc(e,i);return Li(n,n.next),Li(e,e.next)}function kh(i,t){let e=t;const n=i.x,s=i.y;let r=-1/0,o;if(rs(i,e))return e;do{if(rs(i,e.next))return e.next;if(s<=e.y&&s>=e.next.y&&e.next.y!==e.y){const h=e.x+(s-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(h<=n&&h>r&&(r=h,o=e.x<e.next.x?e:e.next,h===n))return o}e=e.next}while(e!==t);if(!o)return null;const a=o,l=o.x,c=o.y;let u=1/0;e=o;do{if(n>=e.x&&e.x>=l&&n!==e.x&&Ic(s<c?n:r,s,l,c,s<c?r:n,s,e.x,e.y)){const h=Math.abs(s-e.y)/(n-e.x);Ds(e,i)&&(h<u||h===u&&(e.x>o.x||e.x===o.x&&Vh(o,e)))&&(o=e,u=h)}e=e.next}while(e!==a);return o}function Vh(i,t){return ke(i.prev,i,t.prev)<0&&ke(t.next,i,i.next)<0}function Wh(i,t,e,n){let s=i;do s.z===0&&(s.z=Zo(s.x,s.y,t,e,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,Xh(s)}function Xh(i){let t,e=1;do{let n=i,s;i=null;let r=null;for(t=0;n;){t++;let o=n,a=0;for(let c=0;c<e&&(a++,o=o.nextZ,!!o);c++);let l=e;for(;a>0||l>0&&o;)a!==0&&(l===0||!o||n.z<=o.z)?(s=n,n=n.nextZ,a--):(s=o,o=o.nextZ,l--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;n=o}r.nextZ=null,e*=2}while(t>1);return i}function Zo(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function qh(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function Ic(i,t,e,n,s,r,o,a){return(s-o)*(t-a)>=(i-o)*(r-a)&&(i-o)*(n-a)>=(e-o)*(t-a)&&(e-o)*(r-a)>=(s-o)*(n-a)}function _s(i,t,e,n,s,r,o,a){return!(i===o&&t===a)&&Ic(i,t,e,n,s,r,o,a)}function Yh(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!Zh(i,t)&&(Ds(i,t)&&Ds(t,i)&&Jh(i,t)&&(ke(i.prev,i,t.prev)||ke(i,t.prev,t))||rs(i,t)&&ke(i.prev,i,i.next)>0&&ke(t.prev,t,t.next)>0)}function ke(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function rs(i,t){return i.x===t.x&&i.y===t.y}function Dc(i,t,e,n){const s=sr(ke(i,t,e)),r=sr(ke(i,t,n)),o=sr(ke(e,n,i)),a=sr(ke(e,n,t));return!!(s!==r&&o!==a||s===0&&ir(i,e,t)||r===0&&ir(i,n,t)||o===0&&ir(e,i,n)||a===0&&ir(e,t,n))}function ir(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function sr(i){return i>0?1:i<0?-1:0}function Zh(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&Dc(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function Ds(i,t){return ke(i.prev,i,i.next)<0?ke(i,t,i.next)>=0&&ke(i,i.prev,t)>=0:ke(i,t,i.prev)<0||ke(i,i.next,t)<0}function Jh(i,t){let e=i,n=!1;const s=(i.x+t.x)/2,r=(i.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==i);return n}function Nc(i,t){const e=Jo(i.i,i.x,i.y),n=Jo(t.i,t.x,t.y),s=i.next,r=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function rl(i,t,e,n){const s=Jo(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function Ns(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function Jo(i,t,e){return{i,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function $h(i,t,e,n){let s=0;for(let r=t,o=e-n;r<e;r+=n)s+=(i[o]-i[r])*(i[r+1]+i[o+1]),o=r;return s}class Kh{static triangulate(t,e,n=2){return Nh(t,e,n)}}class ti{static area(t){const e=t.length;let n=0;for(let s=e-1,r=0;r<e;s=r++)n+=t[s].x*t[r].y-t[r].x*t[s].y;return n*.5}static isClockWise(t){return ti.area(t)<0}static triangulateShape(t,e){const n=[],s=[],r=[];ol(t),al(n,t);let o=t.length;e.forEach(ol);for(let l=0;l<e.length;l++)s.push(o),o+=e[l].length,al(n,e[l]);const a=Kh.triangulate(n,s);for(let l=0;l<a.length;l+=3)r.push(a.slice(l,l+3));return r}}function ol(i){const t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function al(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}class va extends cn{constructor(t=new Tr([new It(.5,.5),new It(-.5,.5),new It(-.5,-.5),new It(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];const n=this,s=[],r=[];for(let a=0,l=t.length;a<l;a++){const c=t[a];o(c)}this.setAttribute("position",new Re(s,3)),this.setAttribute("uv",new Re(r,2)),this.computeVertexNormals();function o(a){const l=[],c=e.curveSegments!==void 0?e.curveSegments:12,u=e.steps!==void 0?e.steps:1,h=e.depth!==void 0?e.depth:1;let f=e.bevelEnabled!==void 0?e.bevelEnabled:!0,d=e.bevelThickness!==void 0?e.bevelThickness:.2,g=e.bevelSize!==void 0?e.bevelSize:d-.1,M=e.bevelOffset!==void 0?e.bevelOffset:0,m=e.bevelSegments!==void 0?e.bevelSegments:3;const p=e.extrudePath,x=e.UVGenerator!==void 0?e.UVGenerator:Qh;let E,v=!1,L,A,_,T;if(p){E=p.getSpacedPoints(u),v=!0,f=!1;const at=p.isCatmullRomCurve3?p.closed:!1;L=p.computeFrenetFrames(u,at),A=new O,_=new O,T=new O}f||(m=0,d=0,g=0,M=0);const F=a.extractPoints(c);let N=F.shape;const B=F.holes;if(!ti.isClockWise(N)){N=N.reverse();for(let at=0,Mt=B.length;at<Mt;at++){const St=B[at];ti.isClockWise(St)&&(B[at]=St.reverse())}}function V(at){const St=10000000000000001e-36;let Ut=at[0];for(let Tt=1;Tt<=at.length;Tt++){const te=Tt%at.length,Ht=at[te],Rt=Ht.x-Ut.x,de=Ht.y-Ut.y,he=Rt*Rt+de*de,k=Math.max(Math.abs(Ht.x),Math.abs(Ht.y),Math.abs(Ut.x),Math.abs(Ut.y)),Me=St*k*k;if(he<=Me){at.splice(te,1),Tt--;continue}Ut=Ht}}V(N),B.forEach(V);const D=B.length,z=N;for(let at=0;at<D;at++){const Mt=B[at];N=N.concat(Mt)}function K(at,Mt,St){return Mt||Pe("ExtrudeGeometry: vec does not exist"),at.clone().addScaledVector(Mt,St)}const q=N.length;function pt(at,Mt,St){let Ut,Tt,te;const Ht=at.x-Mt.x,Rt=at.y-Mt.y,de=St.x-at.x,he=St.y-at.y,k=Ht*Ht+Rt*Rt,Me=Ht*he-Rt*de;if(Math.abs(Me)>Number.EPSILON){const re=Math.sqrt(k),_e=Math.sqrt(de*de+he*he),bt=Mt.x-Rt/re,Ce=Mt.y+Ht/re,Ot=St.x-he/_e,ne=St.y+de/_e,C=((Ot-bt)*he-(ne-Ce)*de)/(Ht*he-Rt*de);Ut=bt+Ht*C-at.x,Tt=Ce+Rt*C-at.y;const S=Ut*Ut+Tt*Tt;if(S<=2)return new It(Ut,Tt);te=Math.sqrt(S/2)}else{let re=!1;Ht>Number.EPSILON?de>Number.EPSILON&&(re=!0):Ht<-Number.EPSILON?de<-Number.EPSILON&&(re=!0):Math.sign(Rt)===Math.sign(he)&&(re=!0),re?(Ut=-Rt,Tt=Ht,te=Math.sqrt(k)):(Ut=Ht,Tt=Rt,te=Math.sqrt(k/2))}return new It(Ut/te,Tt/te)}const et=[];for(let at=0,Mt=z.length,St=Mt-1,Ut=at+1;at<Mt;at++,St++,Ut++)St===Mt&&(St=0),Ut===Mt&&(Ut=0),et[at]=pt(z[at],z[St],z[Ut]);const ut=[];let dt,zt=et.concat();for(let at=0,Mt=D;at<Mt;at++){const St=B[at];dt=[];for(let Ut=0,Tt=St.length,te=Tt-1,Ht=Ut+1;Ut<Tt;Ut++,te++,Ht++)te===Tt&&(te=0),Ht===Tt&&(Ht=0),dt[Ut]=pt(St[Ut],St[te],St[Ht]);ut.push(dt),zt=zt.concat(dt)}let $t;if(m===0)$t=ti.triangulateShape(z,B);else{const at=[],Mt=[];for(let St=0;St<m;St++){const Ut=St/m,Tt=d*Math.cos(Ut*Math.PI/2),te=g*Math.sin(Ut*Math.PI/2)+M;for(let Ht=0,Rt=z.length;Ht<Rt;Ht++){const de=K(z[Ht],et[Ht],te);Gt(de.x,de.y,-Tt),Ut===0&&at.push(de)}for(let Ht=0,Rt=D;Ht<Rt;Ht++){const de=B[Ht];dt=ut[Ht];const he=[];for(let k=0,Me=de.length;k<Me;k++){const re=K(de[k],dt[k],te);Gt(re.x,re.y,-Tt),Ut===0&&he.push(re)}Ut===0&&Mt.push(he)}}$t=ti.triangulateShape(at,Mt)}const ot=$t.length,At=g+M;for(let at=0;at<q;at++){const Mt=f?K(N[at],zt[at],At):N[at];v?(_.copy(L.normals[0]).multiplyScalar(Mt.x),A.copy(L.binormals[0]).multiplyScalar(Mt.y),T.copy(E[0]).add(_).add(A),Gt(T.x,T.y,T.z)):Gt(Mt.x,Mt.y,0)}for(let at=1;at<=u;at++)for(let Mt=0;Mt<q;Mt++){const St=f?K(N[Mt],zt[Mt],At):N[Mt];v?(_.copy(L.normals[at]).multiplyScalar(St.x),A.copy(L.binormals[at]).multiplyScalar(St.y),T.copy(E[at]).add(_).add(A),Gt(T.x,T.y,T.z)):Gt(St.x,St.y,h/u*at)}for(let at=m-1;at>=0;at--){const Mt=at/m,St=d*Math.cos(Mt*Math.PI/2),Ut=g*Math.sin(Mt*Math.PI/2)+M;for(let Tt=0,te=z.length;Tt<te;Tt++){const Ht=K(z[Tt],et[Tt],Ut);Gt(Ht.x,Ht.y,h+St)}for(let Tt=0,te=B.length;Tt<te;Tt++){const Ht=B[Tt];dt=ut[Tt];for(let Rt=0,de=Ht.length;Rt<de;Rt++){const he=K(Ht[Rt],dt[Rt],Ut);v?Gt(he.x,he.y+E[u-1].y,E[u-1].x+St):Gt(he.x,he.y,h+St)}}}Bt(),mt();function Bt(){const at=s.length/3;if(f){let Mt=0,St=q*Mt;for(let Ut=0;Ut<ot;Ut++){const Tt=$t[Ut];Nt(Tt[2]+St,Tt[1]+St,Tt[0]+St)}Mt=u+m*2,St=q*Mt;for(let Ut=0;Ut<ot;Ut++){const Tt=$t[Ut];Nt(Tt[0]+St,Tt[1]+St,Tt[2]+St)}}else{for(let Mt=0;Mt<ot;Mt++){const St=$t[Mt];Nt(St[2],St[1],St[0])}for(let Mt=0;Mt<ot;Mt++){const St=$t[Mt];Nt(St[0]+q*u,St[1]+q*u,St[2]+q*u)}}n.addGroup(at,s.length/3-at,0)}function mt(){const at=s.length/3;let Mt=0;gt(z,Mt),Mt+=z.length;for(let St=0,Ut=B.length;St<Ut;St++){const Tt=B[St];gt(Tt,Mt),Mt+=Tt.length}n.addGroup(at,s.length/3-at,1)}function gt(at,Mt){let St=at.length;for(;--St>=0;){const Ut=St;let Tt=St-1;Tt<0&&(Tt=at.length-1);for(let te=0,Ht=u+m*2;te<Ht;te++){const Rt=q*te,de=q*(te+1),he=Mt+Ut+Rt,k=Mt+Tt+Rt,Me=Mt+Tt+de,re=Mt+Ut+de;Wt(he,k,Me,re)}}}function Gt(at,Mt,St){l.push(at),l.push(Mt),l.push(St)}function Nt(at,Mt,St){Xt(at),Xt(Mt),Xt(St);const Ut=s.length/3,Tt=x.generateTopUV(n,s,Ut-3,Ut-2,Ut-1);lt(Tt[0]),lt(Tt[1]),lt(Tt[2])}function Wt(at,Mt,St,Ut){Xt(at),Xt(Mt),Xt(Ut),Xt(Mt),Xt(St),Xt(Ut);const Tt=s.length/3,te=x.generateSideWallUV(n,s,Tt-6,Tt-3,Tt-2,Tt-1);lt(te[0]),lt(te[1]),lt(te[3]),lt(te[1]),lt(te[2]),lt(te[3])}function Xt(at){s.push(l[at*3+0]),s.push(l[at*3+1]),s.push(l[at*3+2])}function lt(at){r.push(at.x),r.push(at.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return jh(e,n,t)}static fromJSON(t,e){const n=[];for(let r=0,o=t.shapes.length;r<o;r++){const a=e[t.shapes[r]];n.push(a)}const s=t.options.extrudePath;return s!==void 0&&(t.options.extrudePath=new Er[s.type]().fromJSON(s)),new va(n,t.options)}}const Qh={generateTopUV:function(i,t,e,n,s){const r=t[e*3],o=t[e*3+1],a=t[n*3],l=t[n*3+1],c=t[s*3],u=t[s*3+1];return[new It(r,o),new It(a,l),new It(c,u)]},generateSideWallUV:function(i,t,e,n,s,r){const o=t[e*3],a=t[e*3+1],l=t[e*3+2],c=t[n*3],u=t[n*3+1],h=t[n*3+2],f=t[s*3],d=t[s*3+1],g=t[s*3+2],M=t[r*3],m=t[r*3+1],p=t[r*3+2];return Math.abs(a-u)<Math.abs(o-c)?[new It(o,1-l),new It(c,1-h),new It(f,1-g),new It(M,1-p)]:[new It(a,1-l),new It(u,1-h),new It(d,1-g),new It(m,1-p)]}};function jh(i,t,e){if(e.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){const r=i[n];e.shapes.push(r.uuid)}else e.shapes.push(i.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}class Ar extends ma{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new Ar(t.radius,t.detail)}}class Fe extends cn{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};const r=t/2,o=e/2,a=Math.floor(n),l=Math.floor(s),c=a+1,u=l+1,h=t/a,f=e/l,d=[],g=[],M=[],m=[];for(let p=0;p<u;p++){const x=p*f-o;for(let E=0;E<c;E++){const v=E*h-r;g.push(v,-x,0),M.push(0,0,1),m.push(E/a),m.push(1-p/l)}}for(let p=0;p<l;p++)for(let x=0;x<a;x++){const E=x+c*p,v=x+c*(p+1),L=x+1+c*(p+1),A=x+1+c*p;d.push(E,v,A),d.push(v,L,A)}this.setIndex(d),this.setAttribute("position",new Re(g,3)),this.setAttribute("normal",new Re(M,3)),this.setAttribute("uv",new Re(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Fe(t.width,t.height,t.widthSegments,t.heightSegments)}}class Ma extends cn{constructor(t=.5,e=1,n=32,s=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:o},n=Math.max(3,n),s=Math.max(1,s);const a=[],l=[],c=[],u=[];let h=t;const f=(e-t)/s,d=new O,g=new It;for(let M=0;M<=s;M++){for(let m=0;m<=n;m++){const p=r+m/n*o;d.x=h*Math.cos(p),d.y=h*Math.sin(p),l.push(d.x,d.y,d.z),c.push(0,0,1),g.x=(d.x/e+1)/2,g.y=(d.y/e+1)/2,u.push(g.x,g.y)}h+=f}for(let M=0;M<s;M++){const m=M*(n+1);for(let p=0;p<n;p++){const x=p+m,E=x,v=x+n+1,L=x+n+2,A=x+1;a.push(E,v,A),a.push(v,L,A)}}this.setIndex(a),this.setAttribute("position",new Re(l,3)),this.setAttribute("normal",new Re(c,3)),this.setAttribute("uv",new Re(u,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ma(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}}class Sa extends cn{constructor(t=new Tr([new It(0,.5),new It(-.5,-.5),new It(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};const n=[],s=[],r=[],o=[];let a=0,l=0;if(Array.isArray(t)===!1)c(t);else for(let u=0;u<t.length;u++)c(t[u]),this.addGroup(a,l,u),a+=l,l=0;this.setIndex(n),this.setAttribute("position",new Re(s,3)),this.setAttribute("normal",new Re(r,3)),this.setAttribute("uv",new Re(o,2));function c(u){const h=s.length/3,f=u.extractPoints(e);let d=f.shape;const g=f.holes;ti.isClockWise(d)===!1&&(d=d.reverse());for(let m=0,p=g.length;m<p;m++){const x=g[m];ti.isClockWise(x)===!0&&(g[m]=x.reverse())}const M=ti.triangulateShape(d,g);for(let m=0,p=g.length;m<p;m++){const x=g[m];d=d.concat(x)}for(let m=0,p=d.length;m<p;m++){const x=d[m];s.push(x.x,x.y,0),r.push(0,0,1),o.push(x.x,x.y)}for(let m=0,p=M.length;m<p;m++){const x=M[m],E=x[0]+h,v=x[1]+h,L=x[2]+h;n.push(E,v,L),l+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes;return tf(e,t)}static fromJSON(t,e){const n=[];for(let s=0,r=t.shapes.length;s<r;s++){const o=e[t.shapes[s]];n.push(o)}return new Sa(n,t.curveSegments)}}function tf(i,t){if(t.shapes=[],Array.isArray(i))for(let e=0,n=i.length;e<n;e++){const s=i[e];t.shapes.push(s.uuid)}else t.shapes.push(i.uuid);return t}class Rr extends cn{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const l=Math.min(o+a,Math.PI);let c=0;const u=[],h=new O,f=new O,d=[],g=[],M=[],m=[];for(let p=0;p<=n;p++){const x=[],E=p/n,v=o+E*a,L=t*Math.cos(v),A=Math.sqrt(t*t-L*L);let _=0;p===0&&o===0?_=.5/e:p===n&&l===Math.PI&&(_=-.5/e);for(let T=0;T<=e;T++){const F=T/e,N=s+F*r;h.x=-A*Math.cos(N),h.y=L,h.z=A*Math.sin(N),g.push(h.x,h.y,h.z),f.copy(h).normalize(),M.push(f.x,f.y,f.z),m.push(F+_,1-E),x.push(c++)}u.push(x)}for(let p=0;p<n;p++)for(let x=0;x<e;x++){const E=u[p][x+1],v=u[p][x],L=u[p+1][x],A=u[p+1][x+1];(p!==0||o>0)&&d.push(E,v,A),(p!==n-1||l<Math.PI)&&d.push(v,L,A)}this.setIndex(d),this.setAttribute("position",new Re(g,3)),this.setAttribute("normal",new Re(M,3)),this.setAttribute("uv",new Re(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Rr(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class Ri extends cn{constructor(t=1,e=.4,n=12,s=48,r=Math.PI*2,o=0,a=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:s,arc:r,thetaStart:o,thetaLength:a},n=Math.floor(n),s=Math.floor(s);const l=[],c=[],u=[],h=[],f=new O,d=new O,g=new O;for(let M=0;M<=n;M++){const m=o+M/n*a;for(let p=0;p<=s;p++){const x=p/s*r;d.x=(t+e*Math.cos(m))*Math.cos(x),d.y=(t+e*Math.cos(m))*Math.sin(x),d.z=e*Math.sin(m),c.push(d.x,d.y,d.z),f.x=t*Math.cos(x),f.y=t*Math.sin(x),g.subVectors(d,f).normalize(),u.push(g.x,g.y,g.z),h.push(p/s),h.push(M/n)}}for(let M=1;M<=n;M++)for(let m=1;m<=s;m++){const p=(s+1)*M+m-1,x=(s+1)*(M-1)+m-1,E=(s+1)*(M-1)+m,v=(s+1)*M+m;l.push(p,x,v),l.push(x,E,v)}this.setIndex(l),this.setAttribute("position",new Re(c,3)),this.setAttribute("normal",new Re(u,3)),this.setAttribute("uv",new Re(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ri(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}}class gi extends cn{constructor(t=new xa(new O(-1,-1,0),new O(-1,1,0),new O(1,1,0)),e=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:n,radialSegments:s,closed:r};const o=t.computeFrenetFrames(e,r);this.tangents=o.tangents,this.normals=o.normals,this.binormals=o.binormals;const a=new O,l=new O,c=new It;let u=new O;const h=[],f=[],d=[],g=[];M(),this.setIndex(g),this.setAttribute("position",new Re(h,3)),this.setAttribute("normal",new Re(f,3)),this.setAttribute("uv",new Re(d,2));function M(){for(let E=0;E<e;E++)m(E);m(r===!1?e:0),x(),p()}function m(E){u=t.getPointAt(E/e,u);const v=o.normals[E],L=o.binormals[E];for(let A=0;A<=s;A++){const _=A/s*Math.PI*2,T=Math.sin(_),F=-Math.cos(_);l.x=F*v.x+T*L.x,l.y=F*v.y+T*L.y,l.z=F*v.z+T*L.z,l.normalize(),f.push(l.x,l.y,l.z),a.x=u.x+n*l.x,a.y=u.y+n*l.y,a.z=u.z+n*l.z,h.push(a.x,a.y,a.z)}}function p(){for(let E=1;E<=e;E++)for(let v=1;v<=s;v++){const L=(s+1)*(E-1)+(v-1),A=(s+1)*E+(v-1),_=(s+1)*E+v,T=(s+1)*(E-1)+v;g.push(L,A,T),g.push(A,_,T)}}function x(){for(let E=0;E<=e;E++)for(let v=0;v<=s;v++)c.x=E/e,c.y=v/s,d.push(c.x,c.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new gi(new Er[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}}function os(i){const t={};for(const e in i){t[e]={};for(const n in i[e]){const s=i[e][n];if(ll(s))s.isRenderTargetTexture?(ce("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone();else if(Array.isArray(s))if(ll(s[0])){const r=[];for(let o=0,a=s.length;o<a;o++)r[o]=s[o].clone();t[e][n]=r}else t[e][n]=s.slice();else t[e][n]=s}}return t}function un(i){const t={};for(let e=0;e<i.length;e++){const n=os(i[e]);for(const s in n)t[s]=n[s]}return t}function ll(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function ef(i){const t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function Uc(i){const t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:be.workingColorSpace}const nf={clone:os,merge:un};var sf=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,rf=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Ii extends Fs{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=sf,this.fragmentShader=rf,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=os(t.uniforms),this.uniformsGroups=ef(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const s in this.uniforms){const o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(const n in t.uniforms){const s=t.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=e[s.value]||null;break;case"c":this.uniforms[n].value=new Ae().setHex(s.value);break;case"v2":this.uniforms[n].value=new It().fromArray(s.value);break;case"v3":this.uniforms[n].value=new O().fromArray(s.value);break;case"v4":this.uniforms[n].value=new He().fromArray(s.value);break;case"m3":this.uniforms[n].value=new fe().fromArray(s.value);break;case"m4":this.uniforms[n].value=new Le().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(const n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}}class of extends Ii{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}}class le extends Fs{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ae(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ae(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Yo,this.normalScale=new It(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new yn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class af extends Fs{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=bu,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class lf extends Fs{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const so={enabled:!1,files:{},add:function(i,t){this.enabled!==!1&&(cl(i)||(this.files[i]=t))},get:function(i){if(this.enabled!==!1&&!cl(i))return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};function cl(i){try{const t=i.slice(i.indexOf(":")+1);return new URL(t).protocol==="blob:"}catch{return!1}}class Fc{constructor(t,e,n){const s=this;let r=!1,o=0,a=0,l;const c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(u){a++,r===!1&&s.onStart!==void 0&&s.onStart(u,o,a),r=!0},this.itemEnd=function(u){o++,s.onProgress!==void 0&&s.onProgress(u,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(u){s.onError!==void 0&&s.onError(u)},this.resolveURL=function(u){return u=u.normalize("NFC"),l?l(u):u},this.setURLModifier=function(u){return l=u,this},this.addHandler=function(u,h){return c.push(u,h),this},this.removeHandler=function(u){const h=c.indexOf(u);return h!==-1&&c.splice(h,2),this},this.getHandler=function(u){for(let h=0,f=c.length;h<f;h+=2){const d=c[h],g=c[h+1];if(d.global&&(d.lastIndex=0),d.test(u))return g}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}}const cf=new Fc;class ya{constructor(t){this.manager=t!==void 0?t:cf,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){const n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}}ya.DEFAULT_MATERIAL_NAME="__DEFAULT";const Zi=new WeakMap;class Oc extends ya{constructor(t){super(t)}load(t,e,n,s){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);const r=this,o=so.get(`image:${t}`);if(o!==void 0){if(o.complete===!0)r.manager.itemStart(t),setTimeout(function(){e&&e(o),r.manager.itemEnd(t)},0);else{let h=Zi.get(o);h===void 0&&(h=[],Zi.set(o,h)),h.push({onLoad:e,onError:s})}return o}const a=Cs("img");function l(){u(),e&&e(this);const h=Zi.get(this)||[];for(let f=0;f<h.length;f++){const d=h[f];d.onLoad&&d.onLoad(this)}Zi.delete(this),r.manager.itemEnd(t)}function c(h){u(),s&&s(h),so.remove(`image:${t}`);const f=Zi.get(this)||[];for(let d=0;d<f.length;d++){const g=f[d];g.onError&&g.onError(h)}Zi.delete(this),r.manager.itemError(t),r.manager.itemEnd(t)}function u(){a.removeEventListener("load",l,!1),a.removeEventListener("error",c,!1)}return a.addEventListener("load",l,!1),a.addEventListener("error",c,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),so.add(`image:${t}`,a),r.manager.itemStart(t),a.fetchPriority=this.priority,a.src=t,a}}class uf extends ya{constructor(t){super(t)}load(t,e,n,s){const r=new en,o=new Oc(this.manager);return o.setPriority(this.priority),o.setCache(this.cache),o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(t,function(a){r.image=a,r.needsUpdate=!0,e!==void 0&&e(r)},n,s),r}}class Ea extends nn{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Ae(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}}class hf extends Ea{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(nn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ae(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){const e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}}const ro=new Le,ul=new O,hl=new O;class Bc{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new It(512,512),this.mapType=_n,this.map=null,this.mapPass=null,this.matrix=new Le,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ls,this._frameExtents=new It(1,1),this._viewportCount=1,this._viewports=[new He(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera;ul.setFromMatrixPosition(t.matrixWorld),e.position.copy(ul),hl.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(hl),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,s){ro.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(ro,t.coordinateSystem,t.reversedDepth);const r=this._frameExtents,o=s?s.z/r.x:1,a=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;t.coordinateSystem===Rs||t.reversedDepth?e.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,1,0,0,0,0,1):e.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,.5,.5,0,0,0,1),e.multiply(ro)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}const rr=new O,or=new kn,On=new O;class zc extends nn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Le,this.projectionMatrix=new Le,this.projectionMatrixInverse=new Le,this.coordinateSystem=Ln,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(rr,or,On),On.x===1&&On.y===1&&On.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(rr,or,On.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){super.updateWorldMatrix(t,e,n),this.matrixWorld.decompose(rr,or,On),On.x===1&&On.y===1&&On.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(rr,or,On.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}}const ui=new O,fl=new It,dl=new It;class Sn extends zc{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=Ps*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(Ss*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Ps*2*Math.atan(Math.tan(Ss*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){ui.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(ui.x,ui.y).multiplyScalar(-t/ui.z),ui.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(ui.x,ui.y).multiplyScalar(-t/ui.z)}getViewSize(t,e){return this.getViewBounds(t,fl,dl),e.subVectors(dl,fl)}setViewOffset(t,e,n,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(Ss*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s;const o=this.view;if(this.view!==null&&this.view.enabled){const l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,e-=o.offsetY*n/c,s*=o.width/l,n*=o.height/c}const a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}class ff extends Bc{constructor(){super(new Sn(90,1,.5,500)),this.isPointLightShadow=!0}}class gr extends Ea{constructor(t,e,n=0,s=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new ff}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}toJSON(t){const e=super.toJSON(t);return e.object.distance=this.distance,e.object.decay=this.decay,e.object.shadow=this.shadow.toJSON(),e}}class Gc extends zc{constructor(t=-1,e=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=n-t,o=n+t,a=s+e,l=s-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=u*this.view.offsetY,l=a-u*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}class df extends Bc{constructor(){super(new Gc(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class pl extends Ea{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(nn.DEFAULT_UP),this.updateMatrix(),this.target=new nn,this.shadow=new df}dispose(){super.dispose(),this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){const e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}}const Ji=-90,$i=1;class $o extends nn{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new Sn(Ji,$i,t,e);s.layers=this.layers,this.add(s);const r=new Sn(Ji,$i,t,e);r.layers=this.layers,this.add(r);const o=new Sn(Ji,$i,t,e);o.layers=this.layers,this.add(o);const a=new Sn(Ji,$i,t,e);a.layers=this.layers,this.add(a);const l=new Sn(Ji,$i,t,e);l.layers=this.layers,this.add(l);const c=new Sn(Ji,$i,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,s,r,o,a,l]=e;for(const c of e)this.remove(c);if(t===Ln)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Rs)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,o,a,l,c,u]=this.children,h=t.getRenderTarget(),f=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;const M=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let m=!1;t.isWebGLRenderer===!0?m=t.state.buffers.depth.getReversed():m=t.reversedDepthBuffer,t.setRenderTarget(n,0,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,2,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,3,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(n,4,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),n.texture.mipmapsAutoUpdate=M,t.setRenderTarget(n,5,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,u),t.setRenderTarget(h,f,d),t.xr.enabled=g,n.texture.needsPMREMUpdate=!0}}class pf extends Sn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}}const ml=new Le;class mf{constructor(t,e,n=0,s=1/0){this.ray=new Sc(t,e),this.near=n,this.far=s,this.camera=null,this.layers=new fa,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,e.projectionMatrix.elements[14]).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):Pe("Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return ml.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(ml),this}intersectObject(t,e=!0,n=[]){return Ko(t,this,n,e),n.sort(gl),n}intersectObjects(t,e=!0,n=[]){for(let s=0,r=t.length;s<r;s++)Ko(t[s],this,n,e);return n.sort(gl),n}}function gl(i,t){return i.distance-t.distance}function Ko(i,t,e,n){let s=!0;if(i.layers.test(t.layers)&&i.raycast(t,e)===!1&&(s=!1),s===!0&&n===!0){const r=i.children;for(let o=0,a=r.length;o<a;o++)Ko(r[o],t,e,!0)}}function _l(i,t,e,n){const s=gf(n);switch(e){case lc:return i*t;case ra:return i*t/s.components*s.byteLength;case oa:return i*t/s.components*s.byteLength;case Pi:return i*t*2/s.components*s.byteLength;case aa:return i*t*2/s.components*s.byteLength;case cc:return i*t*3/s.components*s.byteLength;case Hn:return i*t*4/s.components*s.byteLength;case la:return i*t*4/s.components*s.byteLength;case hr:case fr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case dr:case pr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case xo:case Mo:return Math.max(i,16)*Math.max(t,8)/4;case _o:case vo:return Math.max(i,8)*Math.max(t,8)/2;case So:case yo:case To:case wo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Eo:case vr:case bo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Ao:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Ro:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case Co:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case Po:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case Lo:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case Io:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case Do:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case No:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case Uo:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case Fo:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case Oo:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case Bo:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case zo:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case Go:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case Ho:case ko:case Vo:return Math.ceil(i/4)*Math.ceil(t/4)*16;case Wo:case Xo:return Math.ceil(i/4)*Math.ceil(t/4)*8;case Mr:case qo:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function gf(i){switch(i){case _n:case sc:return{byteLength:1,components:1};case As:case rc:case Xn:return{byteLength:2,components:1};case ia:case sa:return{byteLength:2,components:4};case Wn:case na:case Pn:return{byteLength:4,components:1};case oc:case ac:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:ta}}));typeof window<"u"&&(window.__THREE__?ce("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=ta);/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Hc(){let i=null,t=!1,e=null,n=null;function s(r,o){n=i.requestAnimationFrame(s),e(r,o)}return{start:function(){t!==!0&&e!==null&&i!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function _f(i){const t=new WeakMap;function e(a,l){const c=a.array,u=a.usage,h=c.byteLength,f=i.createBuffer();i.bindBuffer(l,f),i.bufferData(l,c,u),a.onUploadCallback();let d;if(c instanceof Float32Array)d=i.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)d=i.HALF_FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?d=i.HALF_FLOAT:d=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=i.SHORT;else if(c instanceof Uint32Array)d=i.UNSIGNED_INT;else if(c instanceof Int32Array)d=i.INT;else if(c instanceof Int8Array)d=i.BYTE;else if(c instanceof Uint8Array)d=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:h}}function n(a,l,c){const u=l.array,h=l.updateRanges;if(i.bindBuffer(c,a),h.length===0)i.bufferSubData(c,0,u);else{h.sort((d,g)=>d.start-g.start);let f=0;for(let d=1;d<h.length;d++){const g=h[f],M=h[d];M.start<=g.start+g.count+1?g.count=Math.max(g.count,M.start+M.count-g.start):(++f,h[f]=M)}h.length=f+1;for(let d=0,g=h.length;d<g;d++){const M=h[d];i.bufferSubData(c,M.start*u.BYTES_PER_ELEMENT,u,M.start,M.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);const l=t.get(a);l&&(i.deleteBuffer(l.buffer),t.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){const u=t.get(a);(!u||u.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}const c=t.get(a);if(c===void 0)t.set(a,e(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,a,l),c.version=a.version}}return{get:s,remove:r,update:o}}var xf=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,vf=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Mf=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Sf=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,yf=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Ef=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Tf=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,wf=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,bf=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,Af=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Rf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Cf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Pf=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Lf=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,If=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Df=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Nf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Uf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Ff=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Of=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Bf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,zf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Gf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,Hf=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,kf=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,Vf=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Wf=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Xf=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,qf=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Yf="gl_FragColor = linearToOutputTexel( gl_FragColor );",Zf=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Jf=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,$f=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Kf=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Qf=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,jf=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,td=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,ed=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,nd=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,id=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,sd=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,rd=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,od=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,ad=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,ld=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,cd=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,ud=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,hd=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,fd=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,dd=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,pd=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,md=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,gd=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,_d=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,xd=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,vd=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,Md=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Sd=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,yd=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ed=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Td=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,wd=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,bd=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Ad=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Rd=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Cd=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Pd=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Ld=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Id=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Dd=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Nd=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Ud=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Fd=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Od=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Bd=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,zd=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Gd=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Hd=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,kd=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Vd=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Wd=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Xd=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,qd=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,Yd=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Zd=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Jd=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,$d=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Kd=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Qd=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,jd=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,tp=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,ep=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,np=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,ip=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,sp=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,rp=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,op=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,ap=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,lp=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,cp=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,up=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,hp=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,fp=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,dp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,pp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,mp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,gp=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const _p=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,xp=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,vp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Mp=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Sp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,yp=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ep=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Tp=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,wp=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,bp=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,Ap=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Rp=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Cp=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Pp=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Lp=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Ip=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Dp=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Np=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Up=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Fp=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Op=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Bp=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,zp=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Gp=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Hp=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,kp=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Vp=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Wp=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Xp=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,qp=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Yp=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Zp=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Jp=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,$p=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,ge={alphahash_fragment:xf,alphahash_pars_fragment:vf,alphamap_fragment:Mf,alphamap_pars_fragment:Sf,alphatest_fragment:yf,alphatest_pars_fragment:Ef,aomap_fragment:Tf,aomap_pars_fragment:wf,batching_pars_vertex:bf,batching_vertex:Af,begin_vertex:Rf,beginnormal_vertex:Cf,bsdfs:Pf,iridescence_fragment:Lf,bumpmap_pars_fragment:If,clipping_planes_fragment:Df,clipping_planes_pars_fragment:Nf,clipping_planes_pars_vertex:Uf,clipping_planes_vertex:Ff,color_fragment:Of,color_pars_fragment:Bf,color_pars_vertex:zf,color_vertex:Gf,common:Hf,defaultnormal_vertex:kf,displacementmap_pars_vertex:Vf,displacementmap_vertex:Wf,emissivemap_fragment:Xf,emissivemap_pars_fragment:qf,colorspace_fragment:Yf,colorspace_pars_fragment:Zf,envmap_fragment:Jf,envmap_common_pars_fragment:$f,envmap_pars_fragment:Kf,envmap_pars_vertex:Qf,envmap_physical_pars_fragment:cd,envmap_vertex:jf,fog_vertex:td,fog_pars_vertex:ed,fog_fragment:nd,fog_pars_fragment:id,gradientmap_pars_fragment:sd,lightmap_pars_fragment:rd,lights_lambert_fragment:od,lights_lambert_pars_fragment:ad,lights_pars_begin:ld,lights_toon_fragment:ud,lights_toon_pars_fragment:hd,lights_phong_fragment:fd,lights_phong_pars_fragment:dd,lights_physical_fragment:pd,lights_physical_pars_fragment:md,lights_fragment_begin:gd,lights_fragment_maps:_d,lights_fragment_end:xd,lightprobes_pars_fragment:vd,logdepthbuf_fragment:Md,logdepthbuf_pars_fragment:Sd,logdepthbuf_pars_vertex:yd,logdepthbuf_vertex:Ed,map_fragment:Td,map_pars_fragment:wd,map_particle_fragment:bd,map_particle_pars_fragment:Ad,metalnessmap_fragment:Rd,metalnessmap_pars_fragment:Cd,morphinstance_vertex:Pd,morphcolor_vertex:Ld,morphnormal_vertex:Id,morphtarget_pars_vertex:Dd,morphtarget_vertex:Nd,normal_fragment_begin:Ud,normal_fragment_maps:Fd,normal_pars_fragment:Od,normal_pars_vertex:Bd,normal_vertex:zd,normalmap_pars_fragment:Gd,clearcoat_normal_fragment_begin:Hd,clearcoat_normal_fragment_maps:kd,clearcoat_pars_fragment:Vd,iridescence_pars_fragment:Wd,opaque_fragment:Xd,packing:qd,premultiplied_alpha_fragment:Yd,project_vertex:Zd,dithering_fragment:Jd,dithering_pars_fragment:$d,roughnessmap_fragment:Kd,roughnessmap_pars_fragment:Qd,shadowmap_pars_fragment:jd,shadowmap_pars_vertex:tp,shadowmap_vertex:ep,shadowmask_pars_fragment:np,skinbase_vertex:ip,skinning_pars_vertex:sp,skinning_vertex:rp,skinnormal_vertex:op,specularmap_fragment:ap,specularmap_pars_fragment:lp,tonemapping_fragment:cp,tonemapping_pars_fragment:up,transmission_fragment:hp,transmission_pars_fragment:fp,uv_pars_fragment:dp,uv_pars_vertex:pp,uv_vertex:mp,worldpos_vertex:gp,background_vert:_p,background_frag:xp,backgroundCube_vert:vp,backgroundCube_frag:Mp,cube_vert:Sp,cube_frag:yp,depth_vert:Ep,depth_frag:Tp,distance_vert:wp,distance_frag:bp,equirect_vert:Ap,equirect_frag:Rp,linedashed_vert:Cp,linedashed_frag:Pp,meshbasic_vert:Lp,meshbasic_frag:Ip,meshlambert_vert:Dp,meshlambert_frag:Np,meshmatcap_vert:Up,meshmatcap_frag:Fp,meshnormal_vert:Op,meshnormal_frag:Bp,meshphong_vert:zp,meshphong_frag:Gp,meshphysical_vert:Hp,meshphysical_frag:kp,meshtoon_vert:Vp,meshtoon_frag:Wp,points_vert:Xp,points_frag:qp,shadow_vert:Yp,shadow_frag:Zp,sprite_vert:Jp,sprite_frag:$p},Vt={common:{diffuse:{value:new Ae(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new fe},alphaMap:{value:null},alphaMapTransform:{value:new fe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new fe}},envmap:{envMap:{value:null},envMapRotation:{value:new fe},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new fe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new fe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new fe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new fe},normalScale:{value:new It(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new fe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new fe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new fe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new fe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ae(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Ae(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new fe},alphaTest:{value:0},uvTransform:{value:new fe}},sprite:{diffuse:{value:new Ae(16777215)},opacity:{value:1},center:{value:new It(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new fe},alphaMap:{value:null},alphaMapTransform:{value:new fe},alphaTest:{value:0}}},Gn={basic:{uniforms:un([Vt.common,Vt.specularmap,Vt.envmap,Vt.aomap,Vt.lightmap,Vt.fog]),vertexShader:ge.meshbasic_vert,fragmentShader:ge.meshbasic_frag},lambert:{uniforms:un([Vt.common,Vt.specularmap,Vt.envmap,Vt.aomap,Vt.lightmap,Vt.emissivemap,Vt.bumpmap,Vt.normalmap,Vt.displacementmap,Vt.fog,Vt.lights,{emissive:{value:new Ae(0)},envMapIntensity:{value:1}}]),vertexShader:ge.meshlambert_vert,fragmentShader:ge.meshlambert_frag},phong:{uniforms:un([Vt.common,Vt.specularmap,Vt.envmap,Vt.aomap,Vt.lightmap,Vt.emissivemap,Vt.bumpmap,Vt.normalmap,Vt.displacementmap,Vt.fog,Vt.lights,{emissive:{value:new Ae(0)},specular:{value:new Ae(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ge.meshphong_vert,fragmentShader:ge.meshphong_frag},standard:{uniforms:un([Vt.common,Vt.envmap,Vt.aomap,Vt.lightmap,Vt.emissivemap,Vt.bumpmap,Vt.normalmap,Vt.displacementmap,Vt.roughnessmap,Vt.metalnessmap,Vt.fog,Vt.lights,{emissive:{value:new Ae(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ge.meshphysical_vert,fragmentShader:ge.meshphysical_frag},toon:{uniforms:un([Vt.common,Vt.aomap,Vt.lightmap,Vt.emissivemap,Vt.bumpmap,Vt.normalmap,Vt.displacementmap,Vt.gradientmap,Vt.fog,Vt.lights,{emissive:{value:new Ae(0)}}]),vertexShader:ge.meshtoon_vert,fragmentShader:ge.meshtoon_frag},matcap:{uniforms:un([Vt.common,Vt.bumpmap,Vt.normalmap,Vt.displacementmap,Vt.fog,{matcap:{value:null}}]),vertexShader:ge.meshmatcap_vert,fragmentShader:ge.meshmatcap_frag},points:{uniforms:un([Vt.points,Vt.fog]),vertexShader:ge.points_vert,fragmentShader:ge.points_frag},dashed:{uniforms:un([Vt.common,Vt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ge.linedashed_vert,fragmentShader:ge.linedashed_frag},depth:{uniforms:un([Vt.common,Vt.displacementmap]),vertexShader:ge.depth_vert,fragmentShader:ge.depth_frag},normal:{uniforms:un([Vt.common,Vt.bumpmap,Vt.normalmap,Vt.displacementmap,{opacity:{value:1}}]),vertexShader:ge.meshnormal_vert,fragmentShader:ge.meshnormal_frag},sprite:{uniforms:un([Vt.sprite,Vt.fog]),vertexShader:ge.sprite_vert,fragmentShader:ge.sprite_frag},background:{uniforms:{uvTransform:{value:new fe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ge.background_vert,fragmentShader:ge.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new fe}},vertexShader:ge.backgroundCube_vert,fragmentShader:ge.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ge.cube_vert,fragmentShader:ge.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ge.equirect_vert,fragmentShader:ge.equirect_frag},distance:{uniforms:un([Vt.common,Vt.displacementmap,{referencePosition:{value:new O},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ge.distance_vert,fragmentShader:ge.distance_frag},shadow:{uniforms:un([Vt.lights,Vt.fog,{color:{value:new Ae(0)},opacity:{value:1}}]),vertexShader:ge.shadow_vert,fragmentShader:ge.shadow_frag}};Gn.physical={uniforms:un([Gn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new fe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new fe},clearcoatNormalScale:{value:new It(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new fe},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new fe},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new fe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new fe},sheen:{value:0},sheenColor:{value:new Ae(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new fe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new fe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new fe},transmissionSamplerSize:{value:new It},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new fe},attenuationDistance:{value:0},attenuationColor:{value:new Ae(0)},specularColor:{value:new Ae(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new fe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new fe},anisotropyVector:{value:new It},anisotropyMap:{value:null},anisotropyMapTransform:{value:new fe}}]),vertexShader:ge.meshphysical_vert,fragmentShader:ge.meshphysical_frag};const ar={r:0,b:0,g:0},Kp=new Le,kc=new fe;kc.set(-1,0,0,0,1,0,0,0,1);function Qp(i,t,e,n,s,r){const o=new Ae(0);let a=s===!0?0:1,l,c,u=null,h=0,f=null;function d(x){let E=x.isScene===!0?x.background:null;if(E&&E.isTexture){const v=x.backgroundBlurriness>0;E=t.get(E,v)}return E}function g(x){let E=!1;const v=d(x);v===null?m(o,a):v&&v.isColor&&(m(v,1),E=!0);const L=i.xr.getEnvironmentBlendMode();L==="additive"?e.buffers.color.setClear(0,0,0,1,r):L==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(i.autoClear||E)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function M(x,E){const v=d(E);v&&v.isCubeTexture?(c===void 0&&(c=new Qt(new si(1,1,1),new Ii({name:"BackgroundCubeMaterial",uniforms:os(Gn.backgroundCube.uniforms),vertexShader:Gn.backgroundCube.vertexShader,fragmentShader:Gn.backgroundCube.fragmentShader,side:an,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(L,A,_){this.matrixWorld.copyPosition(_.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=v,c.material.uniforms.backgroundBlurriness.value=E.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Kp.makeRotationFromEuler(E.backgroundRotation)).transpose(),v.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(kc),c.material.toneMapped=be.getTransfer(v.colorSpace)!==De,(u!==v||h!==v.version||f!==i.toneMapping)&&(c.material.needsUpdate=!0,u=v,h=v.version,f=i.toneMapping),c.layers.enableAll(),x.unshift(c,c.geometry,c.material,0,0,null)):v&&v.isTexture&&(l===void 0&&(l=new Qt(new Fe(2,2),new Ii({name:"BackgroundMaterial",uniforms:os(Gn.background.uniforms),vertexShader:Gn.background.vertexShader,fragmentShader:Gn.background.fragmentShader,side:Ci,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=v,l.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,l.material.toneMapped=be.getTransfer(v.colorSpace)!==De,v.matrixAutoUpdate===!0&&v.updateMatrix(),l.material.uniforms.uvTransform.value.copy(v.matrix),(u!==v||h!==v.version||f!==i.toneMapping)&&(l.material.needsUpdate=!0,u=v,h=v.version,f=i.toneMapping),l.layers.enableAll(),x.unshift(l,l.geometry,l.material,0,0,null))}function m(x,E){x.getRGB(ar,Uc(i)),e.buffers.color.setClear(ar.r,ar.g,ar.b,E,r)}function p(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return o},setClearColor:function(x,E=1){o.set(x),a=E,m(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(x){a=x,m(o,a)},render:g,addToRenderList:M,dispose:p}}function jp(i,t){const e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null);let r=s,o=!1;function a(B,G,V,D,z){let K=!1;const q=h(B,D,V,G);r!==q&&(r=q,c(r.object)),K=d(B,D,V,z),K&&g(B,D,V,z),z!==null&&t.update(z,i.ELEMENT_ARRAY_BUFFER),(K||o)&&(o=!1,v(B,G,V,D),z!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(z).buffer))}function l(){return i.createVertexArray()}function c(B){return i.bindVertexArray(B)}function u(B){return i.deleteVertexArray(B)}function h(B,G,V,D){const z=D.wireframe===!0;let K=n[G.id];K===void 0&&(K={},n[G.id]=K);const q=B.isInstancedMesh===!0?B.id:0;let pt=K[q];pt===void 0&&(pt={},K[q]=pt);let et=pt[V.id];et===void 0&&(et={},pt[V.id]=et);let ut=et[z];return ut===void 0&&(ut=f(l()),et[z]=ut),ut}function f(B){const G=[],V=[],D=[];for(let z=0;z<e;z++)G[z]=0,V[z]=0,D[z]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:G,enabledAttributes:V,attributeDivisors:D,object:B,attributes:{},index:null}}function d(B,G,V,D){const z=r.attributes,K=G.attributes;let q=0;const pt=V.getAttributes();for(const et in pt)if(pt[et].location>=0){const dt=z[et];let zt=K[et];if(zt===void 0&&(et==="instanceMatrix"&&B.instanceMatrix&&(zt=B.instanceMatrix),et==="instanceColor"&&B.instanceColor&&(zt=B.instanceColor)),dt===void 0||dt.attribute!==zt||zt&&dt.data!==zt.data)return!0;q++}return r.attributesNum!==q||r.index!==D}function g(B,G,V,D){const z={},K=G.attributes;let q=0;const pt=V.getAttributes();for(const et in pt)if(pt[et].location>=0){let dt=K[et];dt===void 0&&(et==="instanceMatrix"&&B.instanceMatrix&&(dt=B.instanceMatrix),et==="instanceColor"&&B.instanceColor&&(dt=B.instanceColor));const zt={};zt.attribute=dt,dt&&dt.data&&(zt.data=dt.data),z[et]=zt,q++}r.attributes=z,r.attributesNum=q,r.index=D}function M(){const B=r.newAttributes;for(let G=0,V=B.length;G<V;G++)B[G]=0}function m(B){p(B,0)}function p(B,G){const V=r.newAttributes,D=r.enabledAttributes,z=r.attributeDivisors;V[B]=1,D[B]===0&&(i.enableVertexAttribArray(B),D[B]=1),z[B]!==G&&(i.vertexAttribDivisor(B,G),z[B]=G)}function x(){const B=r.newAttributes,G=r.enabledAttributes;for(let V=0,D=G.length;V<D;V++)G[V]!==B[V]&&(i.disableVertexAttribArray(V),G[V]=0)}function E(B,G,V,D,z,K,q){q===!0?i.vertexAttribIPointer(B,G,V,z,K):i.vertexAttribPointer(B,G,V,D,z,K)}function v(B,G,V,D){M();const z=D.attributes,K=V.getAttributes(),q=G.defaultAttributeValues;for(const pt in K){const et=K[pt];if(et.location>=0){let ut=z[pt];if(ut===void 0&&(pt==="instanceMatrix"&&B.instanceMatrix&&(ut=B.instanceMatrix),pt==="instanceColor"&&B.instanceColor&&(ut=B.instanceColor)),ut!==void 0){const dt=ut.normalized,zt=ut.itemSize,$t=t.get(ut);if($t===void 0)continue;const ot=$t.buffer,At=$t.type,Bt=$t.bytesPerElement,mt=At===i.INT||At===i.UNSIGNED_INT||ut.gpuType===na;if(ut.isInterleavedBufferAttribute){const gt=ut.data,Gt=gt.isInterleavedBuffer===!0?gt.stride:gt.itemSize,Nt=ut.offset;if(gt.isInstancedInterleavedBuffer||gt.isInstancedBufferAttribute){for(let Wt=0;Wt<et.locationSize;Wt++)p(et.location+Wt,gt.meshPerAttribute);B.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=gt.meshPerAttribute*gt.count)}else for(let Wt=0;Wt<et.locationSize;Wt++)m(et.location+Wt);i.bindBuffer(i.ARRAY_BUFFER,ot);for(let Wt=0;Wt<et.locationSize;Wt++)E(et.location+Wt,zt/et.locationSize,At,dt,Gt*Bt,(Nt+zt/et.locationSize*Wt)*Bt,mt)}else{if(ut.isInstancedBufferAttribute){for(let gt=0;gt<et.locationSize;gt++)p(et.location+gt,ut.meshPerAttribute);B.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=ut.meshPerAttribute*ut.count)}else for(let gt=0;gt<et.locationSize;gt++)m(et.location+gt);i.bindBuffer(i.ARRAY_BUFFER,ot);for(let gt=0;gt<et.locationSize;gt++)E(et.location+gt,zt/et.locationSize,At,dt,zt*Bt,zt/et.locationSize*gt*Bt,mt)}}else if(q!==void 0){const dt=q[pt];if(dt!==void 0)switch(dt.length){case 2:i.vertexAttrib2fv(et.location,dt);break;case 3:i.vertexAttrib3fv(et.location,dt);break;case 4:i.vertexAttrib4fv(et.location,dt);break;default:i.vertexAttrib1fv(et.location,dt)}}}}x()}function L(){F();for(const B in n){const G=n[B];for(const V in G){const D=G[V];for(const z in D){const K=D[z];for(const q in K)u(K[q].object),delete K[q];delete D[z]}}delete n[B]}}function A(B){if(n[B.id]===void 0)return;const G=n[B.id];for(const V in G){const D=G[V];for(const z in D){const K=D[z];for(const q in K)u(K[q].object),delete K[q];delete D[z]}}delete n[B.id]}function _(B){for(const G in n){const V=n[G];for(const D in V){const z=V[D];if(z[B.id]===void 0)continue;const K=z[B.id];for(const q in K)u(K[q].object),delete K[q];delete z[B.id]}}}function T(B){for(const G in n){const V=n[G],D=B.isInstancedMesh===!0?B.id:0,z=V[D];if(z!==void 0){for(const K in z){const q=z[K];for(const pt in q)u(q[pt].object),delete q[pt];delete z[K]}delete V[D],Object.keys(V).length===0&&delete n[G]}}}function F(){N(),o=!0,r!==s&&(r=s,c(r.object))}function N(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:F,resetDefaultState:N,dispose:L,releaseStatesOfGeometry:A,releaseStatesOfObject:T,releaseStatesOfProgram:_,initAttributes:M,enableAttribute:m,disableUnusedAttributes:x}}function tm(i,t,e){let n;function s(l){n=l}function r(l,c){i.drawArrays(n,l,c),e.update(c,n,1)}function o(l,c,u){u!==0&&(i.drawArraysInstanced(n,l,c,u),e.update(c,n,u))}function a(l,c,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,u);let f=0;for(let d=0;d<u;d++)f+=c[d];e.update(f,n,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function em(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){const _=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(_.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(_){return!(_!==Hn&&n.convert(_)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(_){const T=_===Xn&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(_!==_n&&_!==Pn&&!T&&n.convert(_)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(_){if(_==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";_="mediump"}return _==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const u=l(c);u!==c&&(ce("WebGLRenderer:",c,"not supported, using",u,"instead."),c=u);const h=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),f=e.logarithmicDepthBuffer===!0&&h===!1;e.reversedDepthBuffer===!0&&h===!1&&ce("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&h===!0&&ce("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");const d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),M=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),x=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),E=i.getParameter(i.MAX_VARYING_VECTORS),v=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),L=i.getParameter(i.MAX_SAMPLES),A=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:f,reversedDepthBuffer:h,maxTextures:d,maxVertexTextures:g,maxTextureSize:M,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:x,maxVaryings:E,maxFragmentUniforms:v,maxSamples:L,samples:A}}function nm(i){const t=this;let e=null,n=0,s=!1,r=!1;const o=new fi,a=new fe,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(h,f){const d=h.length!==0||f||n!==0||s;return s=f,n=h.length,d},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,f){e=u(h,f,0)},this.setState=function(h,f,d){const g=h.clippingPlanes,M=h.clipIntersection,m=h.clipShadows,p=i.get(h);if(!s||g===null||g.length===0||r&&!m)r?u(null):c();else{const x=r?0:n,E=x*4;let v=p.clippingState||null;l.value=v,v=u(g,f,E,d);for(let L=0;L!==E;++L)v[L]=e[L];p.clippingState=v,this.numIntersection=M?this.numPlanes:0,this.numPlanes+=x}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function u(h,f,d,g){const M=h!==null?h.length:0;let m=null;if(M!==0){if(m=l.value,g!==!0||m===null){const p=d+M*4,x=f.matrixWorldInverse;a.getNormalMatrix(x),(m===null||m.length<p)&&(m=new Float32Array(p));for(let E=0,v=d;E!==M;++E,v+=4)o.copy(h[E]).applyMatrix4(x,a),o.normal.toArray(m,v),m[v+3]=o.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=M,t.numIntersection=0,m}}class Ta extends Vn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new Tc(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new si(5,5,5),r=new Ii({name:"CubemapFromEquirect",uniforms:os(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:an,blending:Qi});r.uniforms.tEquirect.value=e;const o=new Qt(s,r),a=e.minFilter;return e.minFilter===pi&&(e.minFilter=pn),new $o(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){const r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,s);t.setRenderTarget(r)}}const xl=256,im=3,sm=20,Vc=256,Wc=16,rm=3,om=new O,am=new Ae;class wr{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new $o(1,10,null),this._boxMesh=new Qt(new si(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,s=100,r={}){const{size:o=256,position:a=om}=r,l=this._renderer;this._setSize(o);const c=this._allocateTarget(),u=this._getSourceTarget(!0);e>0&&(u.texture.mipmapsAutoUpdate=!1);const h=l.autoClear,f=l.autoClearColor,d=l.autoClearDepth,g=l.autoClearStencil,M=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,M===null&&(t.background=l.getClearColor(am));const m=new $o(n,s,u);return m.position.copy(a),m.update(l,t),l.autoClear=h,l.autoClearColor=f,l.autoClearDepth=d,l.autoClearStencil=g,t.background=M,e>0&&(u.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Sl(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Ml(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(xl,pc(t))}_fromTexture(t,e){t.mapping===es||t.mapping===bs?this._setSize(t.image.length===0?xl:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);const n=e||this._allocateTarget();return this._textureToCubemap(t),this._applyPMREM(n),n}_allocateTarget(){const t=this._cubeSize,e=vl(t,!1,!1),n=Math.log2(t)-im;for(let s=0;s<=n;s++)e.texture.mipmaps.push({width:t>>s,height:t>>s});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){const e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=vl(e,!0,t)),this._sourceTarget}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(t,e,n){const s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=t,r.activeMipmapLevel=e;const o=t.width>>e;t.viewport.set(0,0,o,o),r.update(this._renderer,s),t.viewport.set(0,0,t.width,t.height)}_textureToCubemap(t){let e;t.mapping===es||t.mapping===bs?(this._cubemapMaterial===null&&(this._cubemapMaterial=Sl()),e=this._cubemapMaterial,e.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Ml()),e=this._equirectMaterial),e.uniforms.envMap.value=t,this._renderCube(this._getSourceTarget(),0,e)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=lm(),this._integrationMaterial=cm());const e=this._cubeSize,n=t.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;const r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/Wc);for(let o=0;o<=n;o++){const a=wr.lodToRoughness(o,n);if(o>n-rm)r.roughness.value=a,this._renderCube(t,o,this._integrationMaterial);else{const l=a>0?Math.log2(e)+.5*Math.log2(6/(Vc*Math.pow(a,4)))+.5:0;s.roughness.value=a,s.lodBias.value=l,this._renderCube(t,o,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=um());const n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._renderCube(t,0,n),s.envMap.value=t.texture,this._renderCube(r,0,n)}}function vl(i,t,e){return new Ta(i,{minFilter:pi,generateMipmaps:t,type:Xn,colorSpace:Sr,depthBuffer:e})}function Os(i,t,e){return new Ii({name:i,uniforms:t,vertexShader:ge.cube_vert,fragmentShader:e,side:an,blending:Qi,depthTest:!1,depthWrite:!1})}function lm(){return Os("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Vc}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function cm(){return Os("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Wc}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function um(){return Os("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${sm}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Ml(){return Os("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Sl(){return Os("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function hm(i){let t=new WeakMap,e=new WeakMap,n=null;function s(f,d=!1){return f==null?null:d?o(f):r(f)}function r(f){if(f&&f.isTexture){const d=f.mapping;if(d===Lr||d===Ir)if(t.has(f)){const g=t.get(f).texture;return a(g,f.mapping)}else{const g=f.image;if(g&&g.height>0){const M=new Ta(g.height);return M.fromEquirectangularTexture(i,f),t.set(f,M),f.addEventListener("dispose",c),a(M.texture,f.mapping)}else return null}}return f}function o(f){if(f&&f.isTexture&&f.isPMREMTexture!==!0){const d=f.mapping,g=d===Lr||d===Ir,M=d===es||d===bs;if(g||M){let m=e.get(f);const p=m!==void 0?m.texture.pmremVersion:0;if(f.isRenderTargetTexture&&f.pmremVersion!==p)return n===null&&(n=new wr(i)),m=g?n.fromEquirectangular(f,m):n.fromCubemap(f,m),m.texture.pmremVersion=f.pmremVersion,e.set(f,m),m.texture;if(m!==void 0)return m.texture;{const x=f.image;return g&&x&&x.height>0||M&&x&&l(x)?(n===null&&(n=new wr(i)),m=g?n.fromEquirectangular(f):n.fromCubemap(f),m.texture.pmremVersion=f.pmremVersion,e.set(f,m),f.addEventListener("dispose",u),m.texture):null}}}return f}function a(f,d){return d===Lr?f.mapping=es:d===Ir&&(f.mapping=bs),f}function l(f){let d=0;const g=6;for(let M=0;M<g;M++)f[M]!==void 0&&d++;return d===g}function c(f){const d=f.target;d.removeEventListener("dispose",c);const g=t.get(d);g!==void 0&&(t.delete(d),g.dispose())}function u(f){const d=f.target;d.removeEventListener("dispose",u);const g=e.get(d);g!==void 0&&(e.delete(d),g.dispose())}function h(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:h}}function fm(i){const t={};function e(n){if(t[n]!==void 0)return t[n];const s=i.getExtension(n);return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const s=e(n);return s===null&&mr("WebGLRenderer: "+n+" extension not supported."),s}}}function dm(i,t,e,n){const s={},r=new WeakMap,o=new FinalizationRegistry(g=>delete s[g]);function a(g){l(g.target)}function l(g){g.index!==null&&t.remove(g.index);for(const m in g.attributes)t.remove(g.attributes[m]);g.removeEventListener("dispose",a),delete s[g.id],o.unregister(g);const M=r.get(g);M&&(t.remove(M),r.delete(g)),n.releaseStatesOfGeometry(g),g.isInstancedBufferGeometry===!0&&delete g._maxInstanceCount,e.memory.geometries--}function c(g,M){return s[M.id]!==void 0||(M.addEventListener("dispose",a),s[M.id]=new WeakRef(M),o.register(M,M.id,M),e.memory.geometries++),M}function u(g){const M=g.attributes;for(const m in M)t.update(M[m],i.ARRAY_BUFFER)}function h(g){const M=g.index,m=g.attributes.position;let p=0;if(m===void 0)return;const x=M!==null?M.array.length:m.array.length/3-1,E=m.count>=65535?Mc:vc,v=new E(Math.ceil(x/3)*6,1),L=v.array;if(M!==null){const _=M.array;p=M.version;for(let T=0,F=0;T<x;T+=3){const N=_[T+0],B=_[T+1],G=_[T+2];L[F++]=N,L[F++]=B,L[F++]=B,L[F++]=G,L[F++]=G,L[F++]=N}}else{p=m.version;for(let _=0,T=0;_<x;_+=3){const F=_+0,N=_+1,B=_+2;L[T++]=F,L[T++]=N,L[T++]=N,L[T++]=B,L[T++]=B,L[T++]=F}}v.version=p;const A=r.get(g);A&&t.remove(A),r.set(g,v)}function f(g){const M=r.get(g);if(M){const m=g.index;m!==null&&M.version<m.version&&h(g)}else h(g);return r.get(g)}function d(){for(const g in s){const M=s[g].deref();M!==void 0&&l(M)}}return{get:c,update:u,getWireframeAttribute:f,dispose:d}}function pm(i,t,e){let n;function s(h){n=h}let r,o;function a(h){r=h.type,o=h.bytesPerElement}function l(h,f){i.drawElements(n,f,r,h*o),e.update(f,n,1)}function c(h,f,d){d!==0&&(i.drawElementsInstanced(n,f,r,h*o,d),e.update(f,n,d))}function u(h,f,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,h,0,d);let M=0;for(let m=0;m<d;m++)M+=f[m];e.update(M,n,1)}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=u}function mm(i){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=a*(r/3);break;case i.LINES:e.lines+=a*(r/2);break;case i.LINE_STRIP:e.lines+=a*(r-1);break;case i.LINE_LOOP:e.lines+=a*r;break;case i.POINTS:e.points+=a*r;break;default:Pe("WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function gm(i,t,e){const n=new WeakMap,s=new He;function r(o,a,l){const c=o.morphTargetInfluences,u=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,h=u!==void 0?u.length:0;let f=n.get(a);if(f===void 0||f.count!==h){let F=function(){_.dispose(),n.delete(a),a.removeEventListener("dispose",F)};f!==void 0&&f.texture.dispose();const d=a.morphAttributes.position!==void 0,g=a.morphAttributes.normal!==void 0,M=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],p=a.morphAttributes.normal||[],x=a.morphAttributes.color||[];let E=0;d===!0&&(E=1),g===!0&&(E=2),M===!0&&(E=3);let v=a.attributes.position.count*E,L=1;v>t.maxTextureSize&&(L=Math.ceil(v/t.maxTextureSize),v=t.maxTextureSize);const A=new Float32Array(v*L*4*h),_=new _c(A,v,L,h);_.type=Pn,_.needsUpdate=!0;const T=E*4;for(let N=0;N<h;N++){const B=m[N],G=p[N],V=x[N],D=v*L*4*N;for(let z=0;z<B.count;z++){const K=z*T;d===!0&&(s.fromBufferAttribute(B,z),A[D+K+0]=s.x,A[D+K+1]=s.y,A[D+K+2]=s.z,A[D+K+3]=0),g===!0&&(s.fromBufferAttribute(G,z),A[D+K+4]=s.x,A[D+K+5]=s.y,A[D+K+6]=s.z,A[D+K+7]=0),M===!0&&(s.fromBufferAttribute(V,z),A[D+K+8]=s.x,A[D+K+9]=s.y,A[D+K+10]=s.z,A[D+K+11]=V.itemSize===4?s.w:1)}}f={count:h,texture:_,size:new It(v,L)},n.set(a,f),a.addEventListener("dispose",F)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",o.morphTexture,e);else{let d=0;for(let M=0;M<c.length;M++)d+=c[M];const g=a.morphTargetsRelative?1:1-d;l.getUniforms().setValue(i,"morphTargetBaseInfluence",g),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",f.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:r}}function _m(i,t,e,n,s){let r=new WeakMap;function o(c){const u=s.render.frame,h=c.geometry,f=t.get(c,h);if(r.get(f)!==u&&(t.update(f),r.set(f,u)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==u&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,u))),c.isSkinnedMesh){const d=c.skeleton;r.get(d)!==u&&(d.update(),r.set(d,u))}return f}function a(){r=new WeakMap}function l(c){const u=c.target;u.removeEventListener("dispose",l),n.releaseStatesOfObject(u),e.remove(u.instanceMatrix),u.instanceColor!==null&&e.remove(u.instanceColor)}return{update:o,dispose:a}}const xm={[Kl]:"LINEAR_TONE_MAPPING",[Ql]:"REINHARD_TONE_MAPPING",[jl]:"CINEON_TONE_MAPPING",[ea]:"ACES_FILMIC_TONE_MAPPING",[ec]:"AGX_TONE_MAPPING",[nc]:"NEUTRAL_TONE_MAPPING",[tc]:"CUSTOM_TONE_MAPPING"};function vm(i,t,e,n,s,r){const o=new Vn(t,e,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1});let a=null,l=null,c=null;const u=new cn;u.setAttribute("position",new Re([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute("uv",new Re([0,2,0,0,2,0],2));const h=new of({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new Qt(u,h),d=new Gc(-1,1,1,-1,0,1);let g=null,M=null,m=!1,p,x=null,E=[],v=!1;this.setSize=function(L,A){o.setSize(L,A),a!==null&&a.setSize(L,A),l!==null&&l.setSize(L,A);for(let _=0;_<E.length;_++){const T=E[_];T.setSize&&T.setSize(L,A)}},this.setEffects=function(L){E=L,v=E.length>0&&E[0].isRenderPass===!0;const A=o.width,_=o.height;E.length>0&&a===null&&(a=new Vn(A,_,{type:Xn,depthBuffer:!1,stencilBuffer:!1}),l=new Vn(A,_,{type:Xn,depthBuffer:!1,stencilBuffer:!1}));const T=s===!0&&E.some(F=>F.needsDepthTexture===!0);T!==(o.depthTexture!==null)&&(T===!0&&c===null&&(c=new is(A,_),r===!0&&(c.format=mi,c.type=ns)),o.dispose(),o.depthTexture=T?c:null,o.resolveDepthBuffer=T,o.storeMultisampledDepthBuffer=T);for(let F=0;F<E.length;F++){const N=E[F];N.setSize&&N.setSize(A,_),T&&N.needsDepthTexture===!0&&N.setDepthTexture&&N.setDepthTexture(c)}},this.begin=function(L,A){if(m||L.toneMapping===ei&&E.length===0)return!1;if(x=A,A!==null){const _=A.width,T=A.height;(o.width!==_||o.height!==T)&&this.setSize(_,T)}return v===!1&&L.setRenderTarget(o),p=L.toneMapping,L.toneMapping=ei,!0},this.hasRenderPass=function(){return v},this.end=function(L,A){L.toneMapping=p,m=!0;let _=o,T=a;for(let F=0;F<E.length;F++){const N=E[F];N.enabled!==!1&&(N.render(L,T,_,A),N.needsSwap!==!1&&(_=T,T=T===a?l:a))}if(g!==L.outputColorSpace||M!==L.toneMapping){g=L.outputColorSpace,M=L.toneMapping,h.defines={},be.getTransfer(g)===De&&(h.defines.SRGB_TRANSFER="");const F=xm[M];F&&(h.defines[F]=""),h.needsUpdate=!0}h.uniforms.tDiffuse.value=_.texture,L.setRenderTarget(x),L.render(f,d),x=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),l!==null&&l.dispose(),u.dispose(),h.dispose()}}const Xc=new en,qc=new is(1,1),Yc=new wc(1),Zc=new _c,Jc=new rh,$c=new Tc,yl=[],El=[],Tl=new Float32Array(16),wl=new Float32Array(9),bl=new Float32Array(4);function as(i,t,e){const n=i[0];if(n<=0||n>0)return i;const s=t*e;let r=yl[s];if(r===void 0&&(r=new Float32Array(s),yl[s]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,i[o].toArray(r,a)}return r}function Ze(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Je(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function Cr(i,t){let e=El[t];e===void 0&&(e=new Int32Array(t),El[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function Mm(i,t){const e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function Sm(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ze(e,t))return;i.uniform2fv(this.addr,t),Je(e,t)}}function ym(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ze(e,t))return;i.uniform3fv(this.addr,t),Je(e,t)}}function Em(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ze(e,t))return;i.uniform4fv(this.addr,t),Je(e,t)}}function Tm(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Ze(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Je(e,t)}else{if(Ze(e,n))return;bl.set(n),i.uniformMatrix2fv(this.addr,!1,bl),Je(e,n)}}function wm(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Ze(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Je(e,t)}else{if(Ze(e,n))return;wl.set(n),i.uniformMatrix3fv(this.addr,!1,wl),Je(e,n)}}function bm(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Ze(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Je(e,t)}else{if(Ze(e,n))return;Tl.set(n),i.uniformMatrix4fv(this.addr,!1,Tl),Je(e,n)}}function Am(i,t){const e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function Rm(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ze(e,t))return;i.uniform2iv(this.addr,t),Je(e,t)}}function Cm(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ze(e,t))return;i.uniform3iv(this.addr,t),Je(e,t)}}function Pm(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ze(e,t))return;i.uniform4iv(this.addr,t),Je(e,t)}}function Lm(i,t){const e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function Im(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ze(e,t))return;i.uniform2uiv(this.addr,t),Je(e,t)}}function Dm(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ze(e,t))return;i.uniform3uiv(this.addr,t),Je(e,t)}}function Nm(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ze(e,t))return;i.uniform4uiv(this.addr,t),Je(e,t)}}function Pr(i){return i.version===0&&(i.compareFunction=fc,i.needsUpdate=!0),i}function Um(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=Pr(qc):r=Xc,e.setTexture2D(t||r,s)}function Fm(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||Jc,s)}function Om(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=Pr(Yc):r=$c,e.setTextureCube(t||r,s)}function Bm(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||Zc,s)}function zm(i){switch(i){case 5126:return Mm;case 35664:return Sm;case 35665:return ym;case 35666:return Em;case 35674:return Tm;case 35675:return wm;case 35676:return bm;case 5124:case 35670:return Am;case 35667:case 35671:return Rm;case 35668:case 35672:return Cm;case 35669:case 35673:return Pm;case 5125:return Lm;case 36294:return Im;case 36295:return Dm;case 36296:return Nm;case 35678:case 36198:case 36298:case 36306:case 35682:return Um;case 35679:case 36299:case 36307:return Fm;case 35680:case 36300:case 36308:case 36293:return Om;case 36289:case 36303:case 36311:case 36292:return Bm}}function Gm(i,t){i.uniform1fv(this.addr,t)}function Hm(i,t){const e=as(t,this.size,2);i.uniform2fv(this.addr,e)}function km(i,t){const e=as(t,this.size,3);i.uniform3fv(this.addr,e)}function Vm(i,t){const e=as(t,this.size,4);i.uniform4fv(this.addr,e)}function Wm(i,t){const e=as(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function Xm(i,t){const e=as(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function qm(i,t){const e=as(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function Ym(i,t){i.uniform1iv(this.addr,t)}function Zm(i,t){i.uniform2iv(this.addr,t)}function Jm(i,t){i.uniform3iv(this.addr,t)}function $m(i,t){i.uniform4iv(this.addr,t)}function Km(i,t){i.uniform1uiv(this.addr,t)}function Qm(i,t){i.uniform2uiv(this.addr,t)}function jm(i,t){i.uniform3uiv(this.addr,t)}function t0(i,t){i.uniform4uiv(this.addr,t)}function e0(i,t,e){const n=this.cache,s=t.length,r=Cr(e,s);Ze(n,r)||(i.uniform1iv(this.addr,r),Je(n,r));let o;this.type===i.SAMPLER_2D_SHADOW?o=Pr(qc):o=Xc;for(let a=0;a!==s;++a)e.setTexture2D(t[a]||o,r[a])}function n0(i,t,e){const n=this.cache,s=t.length,r=Cr(e,s);Ze(n,r)||(i.uniform1iv(this.addr,r),Je(n,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||Jc,r[o])}function i0(i,t,e){const n=this.cache,s=t.length,r=Cr(e,s);Ze(n,r)||(i.uniform1iv(this.addr,r),Je(n,r));let o;this.type===i.SAMPLER_CUBE_SHADOW?o=Pr(Yc):o=$c;for(let a=0;a!==s;++a)e.setTextureCube(t[a]||o,r[a])}function s0(i,t,e){const n=this.cache,s=t.length,r=Cr(e,s);Ze(n,r)||(i.uniform1iv(this.addr,r),Je(n,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||Zc,r[o])}function r0(i){switch(i){case 5126:return Gm;case 35664:return Hm;case 35665:return km;case 35666:return Vm;case 35674:return Wm;case 35675:return Xm;case 35676:return qm;case 5124:case 35670:return Ym;case 35667:case 35671:return Zm;case 35668:case 35672:return Jm;case 35669:case 35673:return $m;case 5125:return Km;case 36294:return Qm;case 36295:return jm;case 36296:return t0;case 35678:case 36198:case 36298:case 36306:case 35682:return e0;case 35679:case 36299:case 36307:return n0;case 35680:case 36300:case 36308:case 36293:return i0;case 36289:case 36303:case 36311:case 36292:return s0}}class o0{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=zm(e.type)}}class a0{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=r0(e.type)}}class l0{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const s=this.seq;for(let r=0,o=s.length;r!==o;++r){const a=s[r];a.setValue(t,e[a.id],n)}}}const oo=/(\w+)(\])?(\[|\.)?/g;function Al(i,t){i.seq.push(t),i.map[t.id]=t}function c0(i,t,e){const n=i.name,s=n.length;for(oo.lastIndex=0;;){const r=oo.exec(n),o=oo.lastIndex;let a=r[1];const l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){Al(e,c===void 0?new o0(a,i,t):new a0(a,i,t));break}else{let h=e.map[a];h===void 0&&(h=new l0(a),Al(e,h)),e=h}}}class _r{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let o=0;o<n;++o){const a=t.getActiveUniform(e,o),l=t.getUniformLocation(e,a.name);c0(a,l,this)}const s=[],r=[];for(const o of this.seq)o.type===t.SAMPLER_2D_SHADOW||o.type===t.SAMPLER_CUBE_SHADOW||o.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,n,s){const r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){const s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,o=e.length;r!==o;++r){const a=e[r],l=n[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,s)}}static seqWithValue(t,e){const n=[];for(let s=0,r=t.length;s!==r;++s){const o=t[s];o.id in e&&n.push(o)}return n}}function Rl(i,t,e){const n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}const u0=37297;let h0=0;function f0(i,t){const e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){const a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}const Cl=new fe;function d0(i){be._getMatrix(Cl,be.workingColorSpace,i);const t=`mat3( ${Cl.elements.map(e=>e.toFixed(4))} )`;switch(be.getTransfer(i)){case yr:return[t,"LinearTransferOETF"];case De:return[t,"sRGBTransferOETF"];default:return ce("WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function Pl(i,t,e){const n=i.getShaderParameter(t,i.COMPILE_STATUS),r=(i.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";const o=/ERROR: 0:(\d+)/.exec(r);if(o){const a=parseInt(o[1]);return e.toUpperCase()+`

`+r+`

`+f0(i.getShaderSource(t),a)}else return r}function p0(i,t){const e=d0(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}const m0={[Kl]:"Linear",[Ql]:"Reinhard",[jl]:"Cineon",[ea]:"ACESFilmic",[ec]:"AgX",[nc]:"Neutral",[tc]:"Custom"};function g0(i,t){const e=m0[t];return e===void 0?(ce("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const lr=new O;function _0(){be.getLuminanceCoefficients(lr);const i=lr.x.toFixed(4),t=lr.y.toFixed(4),e=lr.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function x0(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(xs).join(`
`)}function v0(i){const t=[];for(const e in i){const n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function M0(i,t){const e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const r=i.getActiveAttrib(t,s),o=r.name;let a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:i.getAttribLocation(t,o),locationSize:a}}return e}function xs(i){return i!==""}function Ll(i,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Il(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const S0=/^[ \t]*#include +<([\w\d./]+)>/gm;function Qo(i){return i.replace(S0,y0)}function y0(i,t){const e=ge[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return Qo(e)}const E0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Dl(i){return i.replace(E0,T0)}function T0(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Nl(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}const w0={[vs]:"SHADOWMAP_TYPE_PCF",[gs]:"SHADOWMAP_TYPE_VSM"};function b0(i){return w0[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}const A0={[bs]:"ENVMAP_MODE_REFRACTION"};function R0(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":A0[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}const C0={[$l]:"ENVMAP_BLENDING_MULTIPLY",[Eu]:"ENVMAP_BLENDING_MIX",[Tu]:"ENVMAP_BLENDING_ADD"};function P0(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":C0[i.combine]||"ENVMAP_BLENDING_NONE"}function L0(i,t,e,n){const s=i.getContext(),r=e.defines;let o=e.vertexShader,a=e.fragmentShader;const l=b0(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",u=R0(e),h=P0(e),f=x0(e),d=v0(r),g=s.createProgram();let M,m,p=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(M=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(xs).join(`
`),M.length>0&&(M+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(xs).join(`
`),m.length>0&&(m+=`
`)):(M=[Nl(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+u:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(xs).join(`
`),m=[Nl(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+u:"",e.envMap?"#define "+h:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==ei?"#define TONE_MAPPING":"",e.toneMapping!==ei?ge.tonemapping_pars_fragment:"",e.toneMapping!==ei?g0("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",ge.colorspace_pars_fragment,p0("linearToOutputTexel",e.outputColorSpace),_0(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(xs).join(`
`)),o=Qo(o),o=Ll(o,e),o=Il(o,e),a=Qo(a),a=Ll(a,e),a=Il(a,e),o=Dl(o),a=Dl(a),e.isRawShaderMaterial!==!0&&(p=`#version 300 es
`,M=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+M,m=["#define varying in",e.glslVersion===Da?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Da?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);const x=p+M+o,E=p+m+a,v=Rl(s,s.VERTEX_SHADER,x),L=Rl(s,s.FRAGMENT_SHADER,E);s.attachShader(g,v),s.attachShader(g,L),e.index0AttributeName!==void 0?s.bindAttribLocation(g,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(g,0,"position"),s.linkProgram(g);function A(N){if(i.debug.checkShaderErrors){const B=s.getProgramInfoLog(g)||"",G=s.getShaderInfoLog(v)||"",V=s.getShaderInfoLog(L)||"",D=B.trim(),z=G.trim(),K=V.trim();let q=!0,pt=!0;if(s.getProgramParameter(g,s.LINK_STATUS)===!1)if(q=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,g,v,L);else{const et=Pl(s,v,"vertex"),ut=Pl(s,L,"fragment");Pe("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(g,s.VALIDATE_STATUS)+`

Material Name: `+N.name+`
Material Type: `+N.type+`

Program Info Log: `+D+`
`+et+`
`+ut)}else D!==""?ce("WebGLProgram: Program Info Log:",D):(z===""||K==="")&&(pt=!1);pt&&(N.diagnostics={runnable:q,programLog:D,vertexShader:{log:z,prefix:M},fragmentShader:{log:K,prefix:m}})}s.deleteShader(v),s.deleteShader(L),_=new _r(s,g),T=M0(s,g)}let _;this.getUniforms=function(){return _===void 0&&A(this),_};let T;this.getAttributes=function(){return T===void 0&&A(this),T};let F=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return F===!1&&(F=s.getProgramParameter(g,u0)),F},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(g),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=h0++,this.cacheKey=t,this.usedTimes=1,this.program=g,this.vertexShader=v,this.fragmentShader=L,this}let I0=0;class D0{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){const s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new N0(t),e.set(t,n)),n}}class N0{constructor(t){this.id=I0++,this.code=t,this.usedTimes=0}}function U0(i){return i===Pi||i===vr||i===Mr}function F0(i,t,e,n,s,r){const o=new fa,a=new D0,l=new Set,c=[],u=new Map,h=n.logarithmicDepthBuffer,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(_){return l.add(_),_===0?"uv":`uv${_}`}function g(_,T,F,N,B,G){const V=N.fog,D=B.geometry,z=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?N.environment:null,K=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,q=t.get(_.envMap||z,K),pt=f[_.type];let et=n.precision;_.precision!==null&&(et=n.getMaxPrecision(_.precision),et!==_.precision&&ce("WebGLProgram.getParameters:",_.precision,"not supported, using",et,"instead."));const ut=D.morphAttributes.position||D.morphAttributes.normal||D.morphAttributes.color,dt=ut!==void 0?ut.length:0;let zt=0;D.morphAttributes.position!==void 0&&(zt=1),D.morphAttributes.normal!==void 0&&(zt=2),D.morphAttributes.color!==void 0&&(zt=3);let $t,ot,At,Bt;if(pt){const vt=Gn[pt];$t=vt.vertexShader,ot=vt.fragmentShader}else{$t=_.vertexShader,ot=_.fragmentShader;const vt=a.getVertexShaderStage(_),ie=a.getFragmentShaderStage(_);a.update(_,vt,ie),At=vt.id,Bt=ie.id}const mt=i.getRenderTarget(),gt=i.state.buffers.depth.getReversed(),Gt=B.isInstancedMesh===!0,Nt=B.isBatchedMesh===!0,Wt=!!_.map,Xt=!!_.matcap,lt=!!q,at=lt&&q.isPMREMTexture===!0,Mt=!!_.aoMap,St=!!_.lightMap,Ut=!!_.bumpMap&&_.wireframe===!1,Tt=!!_.normalMap,te=!!_.displacementMap,Ht=!!_.emissiveMap,Rt=!!_.metalnessMap,de=!!_.roughnessMap,he=_.anisotropy>0,k=_.clearcoat>0,Me=_.diffuseRoughness>0,re=_.dispersion>0,_e=_.retroreflectivity>0,bt=_.iridescence>0,Ce=_.sheen>0,Ot=_.transmission>0,ne=he&&!!_.anisotropyMap,C=k&&!!_.clearcoatMap,S=k&&!!_.clearcoatNormalMap,Z=k&&!!_.clearcoatRoughnessMap,xt=Me&&!!_.diffuseRoughnessMap,ft=bt&&!!_.iridescenceMap,Et=bt&&!!_.iridescenceThicknessMap,I=Ce&&!!_.sheenColorMap,b=Ce&&!!_.sheenRoughnessMap,w=!!_.specularMap,X=!!_.specularColorMap,R=!!_.specularIntensityMap,W=Ot&&!!_.transmissionMap,U=Ot&&!!_.thicknessMap,st=!!_.gradientMap,ct=!!_.alphaMap,it=_.alphaTest>0,wt=!!_.alphaHash,Zt=!!_.extensions;let Y=ei;_.toneMapped&&(mt===null||mt.isXRRenderTarget===!0)&&(Y=i.toneMapping);const ht=at?q.isCompressedCubeTexture?q.image[0].mipmaps:q.mipmaps:null,Ct={shaderID:pt,shaderType:_.type,shaderName:_.name,vertexShader:$t,fragmentShader:ot,defines:_.defines,customVertexShaderID:At,customFragmentShaderID:Bt,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:et,batching:Nt,batchingColor:Nt&&B._colorsTexture!==null,instancing:Gt,instancingColor:Gt&&B.instanceColor!==null,instancingMorph:Gt&&B.morphTexture!==null,outputColorSpace:mt===null?i.outputColorSpace:mt.isXRRenderTarget===!0?mt.texture.colorSpace:be.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:Wt,matcap:Xt,envMap:lt,envMapMode:lt&&q.mapping,envMapPMREM:at,envMapMaxLod:at?ht.length-1:null,envMapSize:at?ht[0].width:null,aoMap:Mt,lightMap:St,bumpMap:Ut,normalMap:Tt,displacementMap:te,emissiveMap:Ht,normalMapObjectSpace:Tt&&_.normalMapType===Au,normalMapTangentSpace:Tt&&_.normalMapType===Yo,packedNormalMap:Tt&&_.normalMapType===Yo&&U0(_.normalMap.format),metalnessMap:Rt,roughnessMap:de,anisotropy:he,anisotropyMap:ne,clearcoat:k,clearcoatMap:C,clearcoatNormalMap:S,clearcoatRoughnessMap:Z,diffuseRoughness:Me,diffuseRoughnessMap:xt,dispersion:re,retroreflection:_e,iridescence:bt,iridescenceMap:ft,iridescenceThicknessMap:Et,sheen:Ce,sheenColorMap:I,sheenRoughnessMap:b,specularMap:w,specularColorMap:X,specularIntensityMap:R,transmission:Ot,transmissionMap:W,thicknessMap:U,gradientMap:st,opaque:_.transparent===!1&&_.blending===Ms&&_.alphaToCoverage===!1,alphaMap:ct,alphaTest:it,alphaHash:wt,combine:_.combine,mapUv:Wt&&d(_.map.channel),aoMapUv:Mt&&d(_.aoMap.channel),lightMapUv:St&&d(_.lightMap.channel),bumpMapUv:Ut&&d(_.bumpMap.channel),normalMapUv:Tt&&d(_.normalMap.channel),displacementMapUv:te&&d(_.displacementMap.channel),emissiveMapUv:Ht&&d(_.emissiveMap.channel),metalnessMapUv:Rt&&d(_.metalnessMap.channel),roughnessMapUv:de&&d(_.roughnessMap.channel),anisotropyMapUv:ne&&d(_.anisotropyMap.channel),clearcoatMapUv:C&&d(_.clearcoatMap.channel),clearcoatNormalMapUv:S&&d(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Z&&d(_.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:xt&&d(_.diffuseRoughnessMap.channel),iridescenceMapUv:ft&&d(_.iridescenceMap.channel),iridescenceThicknessMapUv:Et&&d(_.iridescenceThicknessMap.channel),sheenColorMapUv:I&&d(_.sheenColorMap.channel),sheenRoughnessMapUv:b&&d(_.sheenRoughnessMap.channel),specularMapUv:w&&d(_.specularMap.channel),specularColorMapUv:X&&d(_.specularColorMap.channel),specularIntensityMapUv:R&&d(_.specularIntensityMap.channel),transmissionMapUv:W&&d(_.transmissionMap.channel),thicknessMapUv:U&&d(_.thicknessMap.channel),alphaMapUv:ct&&d(_.alphaMap.channel),vertexTangents:!!D.attributes.tangent&&(Tt||he),vertexNormals:!!D.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!D.attributes.color&&D.attributes.color.itemSize===4,pointsUvs:B.isPoints===!0&&!!D.attributes.uv&&(Wt||ct),fog:!!V,useFog:_.fog===!0,fogExp2:!!V&&V.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||D.attributes.normal===void 0&&Tt===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:h,reversedDepthBuffer:gt,skinning:B.isSkinnedMesh===!0,hasPositionAttribute:D.attributes.position!==void 0,morphTargets:D.morphAttributes.position!==void 0,morphNormals:D.morphAttributes.normal!==void 0,morphColors:D.morphAttributes.color!==void 0,morphTargetsCount:dt,morphTextureStride:zt,numSunLights:T.sun.length,numDirLights:T.directional.length,numPointLights:T.point.length,numSpotLights:T.spot.length,numSpotLightMaps:T.spotLightMap.length,numRectAreaLights:T.rectArea.length,numHemiLights:T.hemi.length,numSunLightShadows:T.sunShadowMap.length,numDirLightShadows:T.directionalShadowMap.length,numPointLightShadows:T.pointShadowMap.length,numSpotLightShadows:T.spotShadowMap.length,numSpotLightShadowsWithMaps:T.numSpotLightShadowsWithMaps,numLightProbes:T.numLightProbes,numLightProbeGrids:G.filter(vt=>vt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:_.dithering,shadowMapEnabled:i.shadowMap.enabled&&F.length>0,shadowMapType:i.shadowMap.type,toneMapping:Y,decodeVideoTexture:Wt&&_.map.isVideoTexture===!0&&be.getTransfer(_.map.colorSpace)===De,decodeVideoTextureEmissive:Ht&&_.emissiveMap.isVideoTexture===!0&&be.getTransfer(_.emissiveMap.colorSpace)===De,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===we,flipSided:_.side===an,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:Zt&&_.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Zt&&_.extensions.multiDraw===!0||Nt)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return Ct.vertexUv1s=l.has(1),Ct.vertexUv2s=l.has(2),Ct.vertexUv3s=l.has(3),l.clear(),Ct}function M(_){const T=[];if(_.shaderID?T.push(_.shaderID):(T.push(_.customVertexShaderID),T.push(_.customFragmentShaderID)),_.defines!==void 0)for(const F in _.defines)T.push(F),T.push(_.defines[F]);return _.isRawShaderMaterial===!1&&(m(T,_),p(T,_),T.push(i.outputColorSpace)),T.push(_.customProgramCacheKey),T.join()}function m(_,T){_.push(T.precision),_.push(T.outputColorSpace),_.push(T.envMapMode),_.push(T.envMapPMREM),_.push(T.envMapMaxLod),_.push(T.envMapSize),_.push(T.mapUv),_.push(T.alphaMapUv),_.push(T.lightMapUv),_.push(T.aoMapUv),_.push(T.bumpMapUv),_.push(T.normalMapUv),_.push(T.displacementMapUv),_.push(T.emissiveMapUv),_.push(T.metalnessMapUv),_.push(T.roughnessMapUv),_.push(T.anisotropyMapUv),_.push(T.clearcoatMapUv),_.push(T.clearcoatNormalMapUv),_.push(T.clearcoatRoughnessMapUv),_.push(T.diffuseRoughnessMapUv),_.push(T.iridescenceMapUv),_.push(T.iridescenceThicknessMapUv),_.push(T.sheenColorMapUv),_.push(T.sheenRoughnessMapUv),_.push(T.specularMapUv),_.push(T.specularColorMapUv),_.push(T.specularIntensityMapUv),_.push(T.transmissionMapUv),_.push(T.thicknessMapUv),_.push(T.combine),_.push(T.fogExp2),_.push(T.sizeAttenuation),_.push(T.morphTargetsCount),_.push(T.numSunLights),_.push(T.numDirLights),_.push(T.numPointLights),_.push(T.numSpotLights),_.push(T.numSpotLightMaps),_.push(T.numHemiLights),_.push(T.numRectAreaLights),_.push(T.numSunLightShadows),_.push(T.numDirLightShadows),_.push(T.numPointLightShadows),_.push(T.numSpotLightShadows),_.push(T.numSpotLightShadowsWithMaps),_.push(T.numLightProbes),_.push(T.numLightProbeGrids),_.push(T.shadowMapType),_.push(T.toneMapping),_.push(T.numClippingPlanes),_.push(T.numClipIntersection),_.push(T.depthPacking)}function p(_,T){o.disableAll(),T.instancing&&o.enable(0),T.instancingColor&&o.enable(1),T.instancingMorph&&o.enable(2),T.matcap&&o.enable(3),T.envMap&&o.enable(4),T.normalMapObjectSpace&&o.enable(5),T.normalMapTangentSpace&&o.enable(6),T.clearcoat&&o.enable(7),T.iridescence&&o.enable(8),T.alphaTest&&o.enable(9),T.vertexColors&&o.enable(10),T.vertexAlphas&&o.enable(11),T.vertexUv1s&&o.enable(12),T.vertexUv2s&&o.enable(13),T.vertexUv3s&&o.enable(14),T.vertexTangents&&o.enable(15),T.anisotropy&&o.enable(16),T.alphaHash&&o.enable(17),T.batching&&o.enable(18),T.dispersion&&o.enable(19),T.retroreflection&&o.enable(24),T.diffuseRoughness&&o.enable(25),T.batchingColor&&o.enable(20),T.gradientMap&&o.enable(21),T.packedNormalMap&&o.enable(22),T.vertexNormals&&o.enable(23),_.push(o.mask),o.disableAll(),T.fog&&o.enable(0),T.useFog&&o.enable(1),T.flatShading&&o.enable(2),T.logarithmicDepthBuffer&&o.enable(3),T.reversedDepthBuffer&&o.enable(4),T.skinning&&o.enable(5),T.morphTargets&&o.enable(6),T.morphNormals&&o.enable(7),T.morphColors&&o.enable(8),T.premultipliedAlpha&&o.enable(9),T.shadowMapEnabled&&o.enable(10),T.doubleSided&&o.enable(11),T.flipSided&&o.enable(12),T.useDepthPacking&&o.enable(13),T.dithering&&o.enable(14),T.transmission&&o.enable(15),T.sheen&&o.enable(16),T.opaque&&o.enable(17),T.pointsUvs&&o.enable(18),T.decodeVideoTexture&&o.enable(19),T.decodeVideoTextureEmissive&&o.enable(20),T.alphaToCoverage&&o.enable(21),T.numLightProbeGrids>0&&o.enable(22),T.hasPositionAttribute&&o.enable(23),_.push(o.mask)}function x(_){const T=f[_.type];let F;if(T){const N=Gn[T];F=nf.clone(N.uniforms)}else F=_.uniforms;return F}function E(_,T){let F=u.get(T);return F!==void 0?++F.usedTimes:(F=new L0(i,T,_,s),c.push(F),u.set(T,F)),F}function v(_){if(--_.usedTimes===0){const T=c.indexOf(_);c[T]=c[c.length-1],c.pop(),u.delete(_.cacheKey),_.destroy()}}function L(_){a.remove(_)}function A(){a.dispose()}return{getParameters:g,getProgramCacheKey:M,getUniforms:x,acquireProgram:E,releaseProgram:v,releaseShaderCache:L,programs:c,dispose:A}}function O0(){let i=new WeakMap;function t(o){return i.has(o)}function e(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,l){i.get(o)[a]=l}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function B0(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.materialVariant!==t.materialVariant?i.materialVariant-t.materialVariant:i.z!==t.z?i.z-t.z:i.id-t.id}function Ul(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Fl(){const i=[];let t=0;const e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function o(f){let d=0;return f.isInstancedMesh&&(d+=2),f.isSkinnedMesh&&(d+=1),d}function a(f,d,g,M,m,p){let x=i[t];return x===void 0?(x={id:f.id,object:f,geometry:d,material:g,materialVariant:o(f),groupOrder:M,renderOrder:f.renderOrder,z:m,group:p},i[t]=x):(x.id=f.id,x.object=f,x.geometry=d,x.material=g,x.materialVariant=o(f),x.groupOrder=M,x.renderOrder=f.renderOrder,x.z=m,x.group=p),t++,x}function l(f,d,g,M,m,p,x){x.reversedDepth===!0&&(m=-m);const E=a(f,d,g,M,m,p);g.transmission>0?n.push(E):g.transparent===!0?s.push(E):e.push(E)}function c(f,d,g,M,m,p){const x=a(f,d,g,M,m,p);g.transmission>0?n.unshift(x):g.transparent===!0?s.unshift(x):e.unshift(x)}function u(f,d){e.length>1&&e.sort(f||B0),n.length>1&&n.sort(d||Ul),s.length>1&&s.sort(d||Ul)}function h(){for(let f=t,d=i.length;f<d;f++){const g=i[f];if(g.id===null)break;g.id=null,g.object=null,g.geometry=null,g.material=null,g.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:l,unshift:c,finish:h,sort:u}}function z0(){let i=new WeakMap;function t(n,s){const r=i.get(n);let o;return r===void 0?(o=new Fl,i.set(n,[o])):s>=r.length?(o=new Fl,r.push(o)):o=r[s],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function G0(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new O,color:new Ae};break;case"SpotLight":e={position:new O,direction:new O,color:new Ae,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new O,color:new Ae,distance:0,decay:0};break;case"HemisphereLight":e={direction:new O,skyColor:new Ae,groundColor:new Ae};break;case"RectAreaLight":e={color:new Ae,position:new O,halfWidth:new O,halfHeight:new O};break}return i[t.id]=e,e}}}function H0(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new It};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new It};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new It,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}let k0=0;function V0(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function W0(i){const t=new G0,e=H0(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new O);const s=new O,r=new Le,o=new Le;function a(c){let u=0,h=0,f=0;for(let G=0;G<9;G++)n.probe[G].set(0,0,0);let d=0,g=0,M=0,m=0,p=0,x=0,E=0,v=0,L=0,A=0,_=0,T=0,F=0,N=0;c.sort(V0);for(let G=0,V=c.length;G<V;G++){const D=c[G],z=D.color,K=D.intensity,q=D.distance;let pt=null;if(D.shadow&&D.shadow.map&&(D.shadow.map.texture.format===Pi?pt=D.shadow.map.texture:pt=D.shadow.map.depthTexture||D.shadow.map.texture),D.isAmbientLight)u+=z.r*K,h+=z.g*K,f+=z.b*K;else if(D.isLightProbe){for(let et=0;et<9;et++)n.probe[et].addScaledVector(D.sh.coefficients[et],K);N++}else if(D.isSunLight){const et=t.get(D);if(et.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){const ut=D.shadow,dt=e.get(D);dt.shadowIntensity=ut.intensity,dt.shadowBias=ut.bias,dt.shadowNormalBias=ut.normalBias,dt.shadowRadius=ut.radius,dt.shadowMapSize.copy(ut.mapSize).multiply(ut.getFrameExtents()),n.sunShadow[g]=dt,n.sunShadowMap[g]=pt;const zt=ut.getViewportCount();for(let $t=0;$t<zt;$t++)n.sunShadowMatrix[M+$t]=ut.getMatrix($t),n.sunShadowCascade[M+$t]=ut._cascadeData[$t];M+=zt,g++}n.sun[d]=et,d++}else if(D.isDirectionalLight){const et=t.get(D);if(et.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){const ut=D.shadow,dt=e.get(D);dt.shadowIntensity=ut.intensity,dt.shadowBias=ut.bias,dt.shadowNormalBias=ut.normalBias,dt.shadowRadius=ut.radius,dt.shadowMapSize=ut.mapSize,n.directionalShadow[m]=dt,n.directionalShadowMap[m]=pt,n.directionalShadowMatrix[m]=D.shadow.matrix,L++}n.directional[m]=et,m++}else if(D.isSpotLight){const et=t.get(D);et.position.setFromMatrixPosition(D.matrixWorld),et.color.copy(z).multiplyScalar(K),et.distance=q,et.coneCos=Math.cos(D.angle),et.penumbraCos=Math.cos(D.angle*(1-D.penumbra)),et.decay=D.decay,n.spot[x]=et;const ut=D.shadow;if(D.map&&(n.spotLightMap[T]=D.map,T++,ut.updateMatrices(D),D.castShadow&&F++),n.spotLightMatrix[x]=ut.matrix,D.castShadow){const dt=e.get(D);dt.shadowIntensity=ut.intensity,dt.shadowBias=ut.bias,dt.shadowNormalBias=ut.normalBias,dt.shadowRadius=ut.radius,dt.shadowMapSize=ut.mapSize,n.spotShadow[x]=dt,n.spotShadowMap[x]=pt,_++}x++}else if(D.isRectAreaLight){const et=t.get(D);et.color.copy(z).multiplyScalar(K),et.halfWidth.set(D.width*.5,0,0),et.halfHeight.set(0,D.height*.5,0),n.rectArea[E]=et,E++}else if(D.isPointLight){const et=t.get(D);if(et.color.copy(D.color).multiplyScalar(D.intensity),et.distance=D.distance,et.decay=D.decay,D.castShadow){const ut=D.shadow,dt=e.get(D);dt.shadowIntensity=ut.intensity,dt.shadowBias=ut.bias,dt.shadowNormalBias=ut.normalBias,dt.shadowRadius=ut.radius,dt.shadowMapSize=ut.mapSize,dt.shadowCameraNear=ut.camera.near,dt.shadowCameraFar=ut.camera.far,n.pointShadow[p]=dt,n.pointShadowMap[p]=pt,n.pointShadowMatrix[p]=D.shadow.matrix,A++}n.point[p]=et,p++}else if(D.isHemisphereLight){const et=t.get(D);et.skyColor.copy(D.color).multiplyScalar(K),et.groundColor.copy(D.groundColor).multiplyScalar(K),n.hemi[v]=et,v++}}E>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Vt.LTC_FLOAT_1,n.rectAreaLTC2=Vt.LTC_FLOAT_2):(n.rectAreaLTC1=Vt.LTC_HALF_1,n.rectAreaLTC2=Vt.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=h,n.ambient[2]=f;const B=n.hash;(B.sunLength!==d||B.directionalLength!==m||B.pointLength!==p||B.spotLength!==x||B.rectAreaLength!==E||B.hemiLength!==v||B.numSunShadows!==g||B.numDirectionalShadows!==L||B.numPointShadows!==A||B.numSpotShadows!==_||B.numSpotMaps!==T||B.numLightProbes!==N)&&(n.sun.length=d,n.directional.length=m,n.spot.length=x,n.rectArea.length=E,n.point.length=p,n.hemi.length=v,n.sunShadow.length=g,n.sunShadowMap.length=g,n.sunShadowMatrix.length=M,n.sunShadowCascade.length=M,n.directionalShadow.length=L,n.directionalShadowMap.length=L,n.directionalShadowMatrix.length=L,n.pointShadow.length=A,n.pointShadowMap.length=A,n.pointShadowMatrix.length=A,n.spotShadow.length=_,n.spotShadowMap.length=_,n.spotLightMatrix.length=_+T-F,n.spotLightMap.length=T,n.numSpotLightShadowsWithMaps=F,n.numLightProbes=N,B.sunLength=d,B.directionalLength=m,B.pointLength=p,B.spotLength=x,B.rectAreaLength=E,B.hemiLength=v,B.numSunShadows=g,B.numDirectionalShadows=L,B.numPointShadows=A,B.numSpotShadows=_,B.numSpotMaps=T,B.numLightProbes=N,n.version=k0++)}function l(c,u){let h=0,f=0,d=0,g=0,M=0,m=0;const p=u.matrixWorldInverse;for(let x=0,E=c.length;x<E;x++){const v=c[x];if(v.isSunLight){const L=n.sun[h];L.direction.setFromMatrixPosition(v.matrixWorld),L.direction.transformDirection(p),h++}else if(v.isDirectionalLight){const L=n.directional[f];L.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),L.direction.sub(s),L.direction.transformDirection(p),f++}else if(v.isSpotLight){const L=n.spot[g];L.position.setFromMatrixPosition(v.matrixWorld),L.position.applyMatrix4(p),L.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),L.direction.sub(s),L.direction.transformDirection(p),g++}else if(v.isRectAreaLight){const L=n.rectArea[M];L.position.setFromMatrixPosition(v.matrixWorld),L.position.applyMatrix4(p),o.identity(),r.copy(v.matrixWorld),r.premultiply(p),o.extractRotation(r),L.halfWidth.set(v.width*.5,0,0),L.halfHeight.set(0,v.height*.5,0),L.halfWidth.applyMatrix4(o),L.halfHeight.applyMatrix4(o),M++}else if(v.isPointLight){const L=n.point[d];L.position.setFromMatrixPosition(v.matrixWorld),L.position.applyMatrix4(p),d++}else if(v.isHemisphereLight){const L=n.hemi[m];L.direction.setFromMatrixPosition(v.matrixWorld),L.direction.transformDirection(p),m++}}}return{setup:a,setupView:l,state:n}}function Ol(i){const t=new W0(i),e=[],n=[],s=[];function r(h){u.camera=h,e.length=0,n.length=0,s.length=0}function o(h){h.isLightProbeGrid?s.push(h):e.push(h)}function a(h){n.push(h)}function l(){t.setup(e),s.sort((h,f)=>h.priority-f.priority||h.id-f.id)}function c(h){t.setupView(e,h)}const u={lightsArray:e,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:u,setupLights:l,setupLightsView:c,pushLight:o,pushShadow:a}}function X0(i){let t=new WeakMap;function e(s,r=0){const o=t.get(s);let a;return o===void 0?(a=new Ol(i),t.set(s,[a])):r>=o.length?(a=new Ol(i),o.push(a)):a=o[r],a}function n(){t=new WeakMap}return{get:e,dispose:n}}const q0=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Y0=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Z0=[new O(1,0,0),new O(-1,0,0),new O(0,1,0),new O(0,-1,0),new O(0,0,1),new O(0,0,-1)],J0=[new O(0,-1,0),new O(0,-1,0),new O(0,0,1),new O(0,0,-1),new O(0,-1,0),new O(0,-1,0)],Bl=new Le,ps=new O,ao=new O;function $0(i,t,e){let n=new Ls;const s=new It,r=new It,o=new He,a=new af,l=new lf,c={},u=e.maxTextureSize,h={[Ci]:an,[an]:Ci,[we]:we},f=new Ii({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new It},radius:{value:4}},vertexShader:q0,fragmentShader:Y0}),d=f.clone();d.defines.HORIZONTAL_PASS=1;const g=new cn;g.setAttribute("position",new _i(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const M=new Qt(g,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=vs;let p=this.type;this.render=function(A,_,T){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||A.length===0)return;this.type===su&&(ce("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=vs);const F=i.getRenderTarget(),N=i.getActiveCubeFace(),B=i.getActiveMipmapLevel(),G=i.state;G.setBlending(Qi),G.buffers.depth.getReversed()===!0?G.buffers.color.setClear(0,0,0,0):G.buffers.color.setClear(1,1,1,1),G.buffers.depth.setTest(!0),G.setScissorTest(!1);const V=p!==this.type;V&&_.traverse(function(D){D.material&&(Array.isArray(D.material)?D.material.forEach(z=>z.needsUpdate=!0):D.material.needsUpdate=!0)});for(let D=0,z=A.length;D<z;D++){const K=A[D],q=K.shadow;if(q===void 0){ce("WebGLShadowMap:",K,"has no shadow.");continue}if(q.autoUpdate===!1&&q.needsUpdate===!1)continue;s.copy(q.mapSize);const pt=q.getFrameExtents();s.multiply(pt),r.copy(q.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/pt.x),s.x=r.x*pt.x,q.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/pt.y),s.y=r.y*pt.y,q.mapSize.y=r.y));const et=i.state.buffers.depth.getReversed();if(q.camera._reversedDepth=et,q.map===null||V===!0){if(q.map!==null&&(q.map.depthTexture!==null&&(q.map.depthTexture.dispose(),q.map.depthTexture=null),q.map.dispose()),this.type===gs){if(K.isPointLight){ce("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}q.map=new Vn(s.x,s.y,{format:Pi,type:Xn,minFilter:pn,magFilter:pn,generateMipmaps:!1}),q.map.texture.name=K.name+".shadowMap",q.map.depthTexture=new is(s.x,s.y,Pn),q.map.depthTexture.name=K.name+".shadowMapDepth",q.map.depthTexture.format=xi,q.map.depthTexture.compareFunction=null,q.map.depthTexture.minFilter=tn,q.map.depthTexture.magFilter=tn}else K.isPointLight?(q.map=new Ta(s.x),q.map.depthTexture=new wc(s.x,Wn)):(q.map=new Vn(s.x,s.y),q.map.depthTexture=new is(s.x,s.y,Wn)),q.map.depthTexture.name=K.name+".shadowMap",q.map.depthTexture.format=xi,this.type===vs?(q.map.depthTexture.compareFunction=et?hc:uc,q.map.depthTexture.minFilter=pn,q.map.depthTexture.magFilter=pn):(q.map.depthTexture.compareFunction=null,q.map.depthTexture.minFilter=tn,q.map.depthTexture.magFilter=tn);q.camera.updateProjectionMatrix()}q.map.isWebGLCubeRenderTarget!==!0&&(q.map.width!==s.x||q.map.height!==s.y)&&q.map.setSize(s.x,s.y);const ut=q.map.isWebGLCubeRenderTarget?6:q.getViewportCount();K.isPointLight!==!0&&q.updateMatrices(K,T);const dt=q.camera.layers.mask&4294967294?q.camera.layers:T.layers;for(let zt=0;zt<ut;zt++){const $t=q.getCamera(zt);if(K.isPointLight){const ot=q.camera,At=q.matrix,Bt=K.distance||ot.far;Bt!==ot.far&&(ot.far=Bt,ot.updateProjectionMatrix()),ps.setFromMatrixPosition(K.matrixWorld),ot.position.copy(ps),ao.copy(ot.position),ao.add(Z0[zt]),ot.up.copy(J0[zt]),ot.lookAt(ao),ot.updateMatrixWorld(),At.makeTranslation(-ps.x,-ps.y,-ps.z),Bl.multiplyMatrices(ot.projectionMatrix,ot.matrixWorldInverse),q._frustum.setFromProjectionMatrix(Bl,ot.coordinateSystem,ot.reversedDepth)}if(q.map.isWebGLCubeRenderTarget)i.setRenderTarget(q.map,zt),i.clear();else{zt===0&&(i.setRenderTarget(q.map),i.clear());const ot=q.getViewport(zt);o.set(r.x*ot.x,r.y*ot.y,r.x*ot.z,r.y*ot.w),G.viewport(o)}n=q.getFrustum(zt),v(_,T,$t,K,dt,this.type)}q.isPointLightShadow!==!0&&this.type===gs&&x(q,T),q.needsUpdate=!1}p=this.type,m.needsUpdate=!1,i.setRenderTarget(F,N,B)};function x(A,_){const T=t.update(M);f.defines.VSM_SAMPLES!==A.blurSamples&&(f.defines.VSM_SAMPLES=A.blurSamples,d.defines.VSM_SAMPLES=A.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),A.mapPass===null?A.mapPass=new Vn(s.x,s.y,{format:Pi,type:Xn}):(A.mapPass.width!==A.map.width||A.mapPass.height!==A.map.height)&&A.mapPass.setSize(A.map.width,A.map.height),f.uniforms.shadow_pass.value=A.map.depthTexture,f.uniforms.resolution.value.set(A.map.width,A.map.height),f.uniforms.radius.value=A.radius,i.setRenderTarget(A.mapPass),i.clear(),i.renderBufferDirect(_,null,T,f,M,null),d.uniforms.shadow_pass.value=A.mapPass.texture,d.uniforms.resolution.value.set(A.map.width,A.map.height),d.uniforms.radius.value=A.radius,i.setRenderTarget(A.map),i.clear(),i.renderBufferDirect(_,null,T,d,M,null)}function E(A,_,T,F){let N=null;const B=T.isPointLight===!0?A.customDistanceMaterial:A.customDepthMaterial;if(B!==void 0)N=B;else if(N=T.isPointLight===!0?l:a,i.localClippingEnabled&&_.clipShadows===!0&&Array.isArray(_.clippingPlanes)&&_.clippingPlanes.length!==0||_.displacementMap&&_.displacementScale!==0||_.alphaMap&&_.alphaTest>0||_.map&&_.alphaTest>0||_.alphaToCoverage===!0){const G=N.uuid,V=_.uuid;let D=c[G];D===void 0&&(D={},c[G]=D);let z=D[V];z===void 0&&(z=N.clone(),D[V]=z,_.addEventListener("dispose",L)),N=z}if(N.visible=_.visible,N.wireframe=_.wireframe,F===gs?N.side=_.shadowSide!==null?_.shadowSide:_.side:N.side=_.shadowSide!==null?_.shadowSide:h[_.side],N.alphaMap=_.alphaMap,N.alphaTest=_.alphaToCoverage===!0?.5:_.alphaTest,N.map=_.map,N.clipShadows=_.clipShadows,N.clippingPlanes=_.clippingPlanes,N.clipIntersection=_.clipIntersection,N.displacementMap=_.displacementMap,N.displacementScale=_.displacementScale,N.displacementBias=_.displacementBias,N.wireframeLinewidth=_.wireframeLinewidth,N.linewidth=_.linewidth,T.isPointLight===!0&&N.isMeshDistanceMaterial===!0){const G=i.properties.get(N);G.light=T}return N}function v(A,_,T,F,N,B){if(A.visible===!1)return;if(A.layers.test(N)&&(A.isMesh||A.isLine||A.isPoints)&&(A.castShadow||A.receiveShadow&&B===gs)&&(!A.frustumCulled||A.intersectsFrustum(n))){A.modelViewMatrix.multiplyMatrices(T.matrixWorldInverse,A.matrixWorld);const D=t.update(A),z=A.material;if(Array.isArray(z)){const K=D.groups;for(let q=0,pt=K.length;q<pt;q++){const et=K[q],ut=z[et.materialIndex];if(ut&&ut.visible){const dt=E(A,ut,F,B);A.onBeforeShadow(i,A,_,T,D,dt,et),i.renderBufferDirect(T,null,D,dt,A,et),A.onAfterShadow(i,A,_,T,D,dt,et)}}}else if(z.visible){const K=E(A,z,F,B);A.onBeforeShadow(i,A,_,T,D,K,null),i.renderBufferDirect(T,null,D,K,A,null),A.onAfterShadow(i,A,_,T,D,K,null)}}const V=A.children;for(let D=0,z=V.length;D<z;D++)v(V[D],_,T,F,N,B)}function L(A){A.target.removeEventListener("dispose",L);for(const T in c){const F=c[T],N=A.target.uuid;N in F&&(F[N].dispose(),delete F[N])}}}function K0(i,t){function e(){let R=!1;const W=new He;let U=null;const st=new He(0,0,0,0);return{setMask:function(ct){U!==ct&&!R&&(i.colorMask(ct,ct,ct,ct),U=ct)},setLocked:function(ct){R=ct},setClear:function(ct,it,wt,Zt,Y){Y===!0&&(ct*=Zt,it*=Zt,wt*=Zt),W.set(ct,it,wt,Zt),st.equals(W)===!1&&(i.clearColor(ct,it,wt,Zt),st.copy(W))},reset:function(){R=!1,U=null,st.set(-1,0,0,0)}}}function n(){let R=!1,W=!1,U=null,st=null,ct=null;return{setReversed:function(it){if(W!==it){const wt=t.get("EXT_clip_control");it?wt.clipControlEXT(wt.LOWER_LEFT_EXT,wt.ZERO_TO_ONE_EXT):wt.clipControlEXT(wt.LOWER_LEFT_EXT,wt.NEGATIVE_ONE_TO_ONE_EXT),W=it;const Zt=ct;ct=null,this.setClear(Zt)}},getReversed:function(){return W},setTest:function(it){it?gt(i.DEPTH_TEST):Gt(i.DEPTH_TEST)},setMask:function(it){U!==it&&!R&&(i.depthMask(it),U=it)},setFunc:function(it){if(W&&(it=Bu[it]),st!==it){switch(it){case lo:i.depthFunc(i.NEVER);break;case co:i.depthFunc(i.ALWAYS);break;case uo:i.depthFunc(i.LESS);break;case ws:i.depthFunc(i.LEQUAL);break;case ho:i.depthFunc(i.EQUAL);break;case fo:i.depthFunc(i.GEQUAL);break;case po:i.depthFunc(i.GREATER);break;case mo:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}st=it}},setLocked:function(it){R=it},setClear:function(it){ct!==it&&(ct=it,W&&(it=1-it),i.clearDepth(it))},reset:function(){R=!1,U=null,st=null,ct=null,W=!1}}}function s(){let R=!1,W=null,U=null,st=null,ct=null,it=null,wt=null,Zt=null,Y=null;return{setTest:function(ht){R||(ht?gt(i.STENCIL_TEST):Gt(i.STENCIL_TEST))},setMask:function(ht){W!==ht&&!R&&(i.stencilMask(ht),W=ht)},setFunc:function(ht,Ct,vt){(U!==ht||st!==Ct||ct!==vt)&&(i.stencilFunc(ht,Ct,vt),U=ht,st=Ct,ct=vt)},setOp:function(ht,Ct,vt){(it!==ht||wt!==Ct||Zt!==vt)&&(i.stencilOp(ht,Ct,vt),it=ht,wt=Ct,Zt=vt)},setLocked:function(ht){R=ht},setClear:function(ht){Y!==ht&&(i.clearStencil(ht),Y=ht)},reset:function(){R=!1,W=null,U=null,st=null,ct=null,it=null,wt=null,Zt=null,Y=null}}}const r=new e,o=new n,a=new s;let l={};const c=new WeakMap;let u={},h={},f={},d=new WeakMap,g=[],M=null,m=!1,p=null,x=null,E=null,v=null,L=null,A=null,_=null,T=new Ae(0,0,0),F=0,N=!1,B=null,G=null,V=null,D=null,z=null;const K=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let q=!1,pt=0;const et=i.getParameter(i.VERSION);et.indexOf("WebGL")!==-1?(pt=parseFloat(/^WebGL (\d)/.exec(et)[1]),q=pt>=1):et.indexOf("OpenGL ES")!==-1&&(pt=parseFloat(/^OpenGL ES (\d)/.exec(et)[1]),q=pt>=2);let ut=null,dt={};const zt=i.getParameter(i.SCISSOR_BOX),$t=i.getParameter(i.VIEWPORT),ot=new He().fromArray(zt),At=new He().fromArray($t);function Bt(R,W,U,st){const ct=new Uint8Array(4),it=i.createTexture();i.bindTexture(R,it),i.texParameteri(R,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(R,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let wt=0;wt<U;wt++)R===i.TEXTURE_3D||R===i.TEXTURE_2D_ARRAY?i.texImage3D(W,0,i.RGBA,1,1,st,0,i.RGBA,i.UNSIGNED_BYTE,ct):i.texImage2D(W+wt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,ct);return it}const mt={};mt[i.TEXTURE_2D]=Bt(i.TEXTURE_2D,i.TEXTURE_2D,1),mt[i.TEXTURE_CUBE_MAP]=Bt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),mt[i.TEXTURE_2D_ARRAY]=Bt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),mt[i.TEXTURE_3D]=Bt(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),gt(i.DEPTH_TEST),o.setFunc(ws),Ut(!1),Tt(Pa),gt(i.CULL_FACE),Mt(Qi);function gt(R){u[R]!==!0&&(i.enable(R),u[R]=!0)}function Gt(R){u[R]!==!1&&(i.disable(R),u[R]=!1)}function Nt(R,W){return f[R]!==W?(i.bindFramebuffer(R,W),f[R]=W,R===i.DRAW_FRAMEBUFFER&&(f[i.FRAMEBUFFER]=W),R===i.FRAMEBUFFER&&(f[i.DRAW_FRAMEBUFFER]=W),!0):!1}function Wt(R,W){let U=g,st=!1;if(R){U=d.get(W),U===void 0&&(U=[],d.set(W,U));const ct=R.textures;if(U.length!==ct.length||U[0]!==i.COLOR_ATTACHMENT0){for(let it=0,wt=ct.length;it<wt;it++)U[it]=i.COLOR_ATTACHMENT0+it;U.length=ct.length,st=!0}}else U[0]!==i.BACK&&(U[0]=i.BACK,st=!0);st&&i.drawBuffers(U)}function Xt(R){return M!==R?(i.useProgram(R),M=R,!0):!1}const lt={[Ki]:i.FUNC_ADD,[ou]:i.FUNC_SUBTRACT,[au]:i.FUNC_REVERSE_SUBTRACT};lt[lu]=i.MIN,lt[cu]=i.MAX;const at={[uu]:i.ZERO,[hu]:i.ONE,[fu]:i.SRC_COLOR,[Zl]:i.SRC_ALPHA,[xu]:i.SRC_ALPHA_SATURATE,[gu]:i.DST_COLOR,[pu]:i.DST_ALPHA,[du]:i.ONE_MINUS_SRC_COLOR,[Jl]:i.ONE_MINUS_SRC_ALPHA,[_u]:i.ONE_MINUS_DST_COLOR,[mu]:i.ONE_MINUS_DST_ALPHA,[vu]:i.CONSTANT_COLOR,[Mu]:i.ONE_MINUS_CONSTANT_COLOR,[Su]:i.CONSTANT_ALPHA,[yu]:i.ONE_MINUS_CONSTANT_ALPHA};function Mt(R,W,U,st,ct,it,wt,Zt,Y,ht){if(R===Qi){m===!0&&(Gt(i.BLEND),m=!1);return}if(m===!1&&(gt(i.BLEND),m=!0),R!==ru){if(R!==p||ht!==N){if((x!==Ki||L!==Ki)&&(i.blendEquation(i.FUNC_ADD),x=Ki,L=Ki),ht)switch(R){case Ms:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case xr:i.blendFunc(i.ONE,i.ONE);break;case La:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Ia:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:Pe("WebGLState: Invalid blending: ",R);break}else switch(R){case Ms:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case xr:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case La:Pe("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Ia:Pe("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Pe("WebGLState: Invalid blending: ",R);break}E=null,v=null,A=null,_=null,T.set(0,0,0),F=0,p=R,N=ht}return}ct=ct||W,it=it||U,wt=wt||st,(W!==x||ct!==L)&&(i.blendEquationSeparate(lt[W],lt[ct]),x=W,L=ct),(U!==E||st!==v||it!==A||wt!==_)&&(i.blendFuncSeparate(at[U],at[st],at[it],at[wt]),E=U,v=st,A=it,_=wt),(Zt.equals(T)===!1||Y!==F)&&(i.blendColor(Zt.r,Zt.g,Zt.b,Y),T.copy(Zt),F=Y),p=R,N=!1}function St(R,W){R.side===we?Gt(i.CULL_FACE):gt(i.CULL_FACE);let U=R.side===an;W&&(U=!U),Ut(U),R.blending===Ms&&R.transparent===!1?Mt(Qi):Mt(R.blending,R.blendEquation,R.blendSrc,R.blendDst,R.blendEquationAlpha,R.blendSrcAlpha,R.blendDstAlpha,R.blendColor,R.blendAlpha,R.premultipliedAlpha),o.setFunc(R.depthFunc),o.setTest(R.depthTest),o.setMask(R.depthWrite),r.setMask(R.colorWrite);const st=R.stencilWrite;a.setTest(st),st&&(a.setMask(R.stencilWriteMask),a.setFunc(R.stencilFunc,R.stencilRef,R.stencilFuncMask),a.setOp(R.stencilFail,R.stencilZFail,R.stencilZPass)),Ht(R.polygonOffset,R.polygonOffsetFactor,R.polygonOffsetUnits),R.alphaToCoverage===!0?gt(i.SAMPLE_ALPHA_TO_COVERAGE):Gt(i.SAMPLE_ALPHA_TO_COVERAGE)}function Ut(R){B!==R&&(R?i.frontFace(i.CW):i.frontFace(i.CCW),B=R)}function Tt(R){R!==nu?(gt(i.CULL_FACE),R!==G&&(R===Pa?i.cullFace(i.BACK):R===iu?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Gt(i.CULL_FACE),G=R}function te(R){R!==V&&(q&&i.lineWidth(R),V=R)}function Ht(R,W,U){R?(gt(i.POLYGON_OFFSET_FILL),(D!==W||z!==U)&&(D=W,z=U,o.getReversed()&&(W=-W,U=-U),i.polygonOffset(W,U))):Gt(i.POLYGON_OFFSET_FILL)}function Rt(R){R?gt(i.SCISSOR_TEST):Gt(i.SCISSOR_TEST)}function de(R){R===void 0&&(R=i.TEXTURE0+K-1),ut!==R&&(i.activeTexture(R),ut=R)}function he(R,W,U){U===void 0&&(ut===null?U=i.TEXTURE0+K-1:U=ut);let st=dt[U];st===void 0&&(st={type:void 0,texture:void 0},dt[U]=st),(st.type!==R||st.texture!==W)&&(ut!==U&&(i.activeTexture(U),ut=U),i.bindTexture(R,W||mt[R]),st.type=R,st.texture=W)}function k(){const R=dt[ut];R!==void 0&&R.type!==void 0&&(i.bindTexture(R.type,null),R.type=void 0,R.texture=void 0)}function Me(){try{i.compressedTexImage2D(...arguments)}catch(R){Pe("WebGLState:",R)}}function re(){try{i.compressedTexImage3D(...arguments)}catch(R){Pe("WebGLState:",R)}}function _e(){try{i.texSubImage2D(...arguments)}catch(R){Pe("WebGLState:",R)}}function bt(){try{i.texSubImage3D(...arguments)}catch(R){Pe("WebGLState:",R)}}function Ce(){try{i.compressedTexSubImage2D(...arguments)}catch(R){Pe("WebGLState:",R)}}function Ot(){try{i.compressedTexSubImage3D(...arguments)}catch(R){Pe("WebGLState:",R)}}function ne(){try{i.texStorage2D(...arguments)}catch(R){Pe("WebGLState:",R)}}function C(){try{i.texStorage3D(...arguments)}catch(R){Pe("WebGLState:",R)}}function S(){try{i.texImage2D(...arguments)}catch(R){Pe("WebGLState:",R)}}function Z(){try{i.texImage3D(...arguments)}catch(R){Pe("WebGLState:",R)}}function xt(R){return h[R]!==void 0?h[R]:i.getParameter(R)}function ft(R,W){h[R]!==W&&(i.pixelStorei(R,W),h[R]=W)}function Et(R){ot.equals(R)===!1&&(i.scissor(R.x,R.y,R.z,R.w),ot.copy(R))}function I(R){At.equals(R)===!1&&(i.viewport(R.x,R.y,R.z,R.w),At.copy(R))}function b(R,W){let U=c.get(W);U===void 0&&(U=new WeakMap,c.set(W,U));let st=U.get(R);st===void 0&&(st=i.getUniformBlockIndex(W,R.name),i.uniformBlockBinding(W,st,st),U.set(R,st))}function w(R,W,U){const ct=c.get(W).get(R);l[ct]!==U&&(i.bindBufferBase(i.UNIFORM_BUFFER,ct,U),l[ct]=U)}function X(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),u={},h={},ut=null,dt={},f={},l={},d=new WeakMap,g=[],M=null,m=!1,p=null,x=null,E=null,v=null,L=null,A=null,_=null,T=new Ae(0,0,0),F=0,N=!1,B=null,G=null,V=null,D=null,z=null,ot.set(0,0,i.canvas.width,i.canvas.height),At.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:gt,disable:Gt,bindFramebuffer:Nt,drawBuffers:Wt,useProgram:Xt,setBlending:Mt,setMaterial:St,setFlipSided:Ut,setCullFace:Tt,setLineWidth:te,setPolygonOffset:Ht,setScissorTest:Rt,activeTexture:de,bindTexture:he,unbindTexture:k,compressedTexImage2D:Me,compressedTexImage3D:re,texImage2D:S,texImage3D:Z,pixelStorei:ft,getParameter:xt,updateUBOMapping:b,uniformBlockBinding:w,texStorage2D:ne,texStorage3D:C,texSubImage2D:_e,texSubImage3D:bt,compressedTexSubImage2D:Ce,compressedTexSubImage3D:Ot,scissor:Et,viewport:I,reset:X}}function Q0(i,t,e,n,s,r,o){const a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new It,u=new WeakMap,h=new Set;let f;const d=new WeakMap,g=new Set,M=new FinalizationRegistry(C=>g.delete(C));let m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function p(C,S){return m?new OffscreenCanvas(C,S):Cs("canvas")}function x(C,S,Z){let xt=1;const ft=ne(C);if((ft.width>Z||ft.height>Z)&&(xt=Z/Math.max(ft.width,ft.height)),xt<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){const Et=Math.floor(xt*ft.width),I=Math.floor(xt*ft.height);f===void 0&&(f=p(Et,I));const b=S?p(Et,I):f;return b.width=Et,b.height=I,b.getContext("2d").drawImage(C,0,0,Et,I),ce("WebGLRenderer: Texture has been resized from ("+ft.width+"x"+ft.height+") to ("+Et+"x"+I+")."),b}else return"data"in C&&ce("WebGLRenderer: Image in DataTexture is too big ("+ft.width+"x"+ft.height+")."),C;return C}function E(C){return C.generateMipmaps}function v(C){i.generateMipmap(C)}function L(C){return C.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:C.isWebGL3DRenderTarget?i.TEXTURE_3D:C.isWebGLArrayRenderTarget||C.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function A(C,S,Z,xt,ft,Et=!1){if(C!==null){if(i[C]!==void 0)return i[C];ce("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let I;xt&&(I=t.get("EXT_texture_norm16"),I||ce("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let b=S;if(S===i.RED&&(Z===i.FLOAT&&(b=i.R32F),Z===i.HALF_FLOAT&&(b=i.R16F),Z===i.UNSIGNED_BYTE&&(b=i.R8),Z===i.UNSIGNED_SHORT&&I&&(b=I.R16_EXT),Z===i.SHORT&&I&&(b=I.R16_SNORM_EXT)),S===i.RED_INTEGER&&(Z===i.UNSIGNED_BYTE&&(b=i.R8UI),Z===i.UNSIGNED_SHORT&&(b=i.R16UI),Z===i.UNSIGNED_INT&&(b=i.R32UI),Z===i.BYTE&&(b=i.R8I),Z===i.SHORT&&(b=i.R16I),Z===i.INT&&(b=i.R32I)),S===i.RG&&(Z===i.FLOAT&&(b=i.RG32F),Z===i.HALF_FLOAT&&(b=i.RG16F),Z===i.UNSIGNED_BYTE&&(b=i.RG8),Z===i.UNSIGNED_SHORT&&I&&(b=I.RG16_EXT),Z===i.SHORT&&I&&(b=I.RG16_SNORM_EXT)),S===i.RG_INTEGER&&(Z===i.UNSIGNED_BYTE&&(b=i.RG8UI),Z===i.UNSIGNED_SHORT&&(b=i.RG16UI),Z===i.UNSIGNED_INT&&(b=i.RG32UI),Z===i.BYTE&&(b=i.RG8I),Z===i.SHORT&&(b=i.RG16I),Z===i.INT&&(b=i.RG32I)),S===i.RGB_INTEGER&&(Z===i.UNSIGNED_BYTE&&(b=i.RGB8UI),Z===i.UNSIGNED_SHORT&&(b=i.RGB16UI),Z===i.UNSIGNED_INT&&(b=i.RGB32UI),Z===i.BYTE&&(b=i.RGB8I),Z===i.SHORT&&(b=i.RGB16I),Z===i.INT&&(b=i.RGB32I)),S===i.RGBA_INTEGER&&(Z===i.UNSIGNED_BYTE&&(b=i.RGBA8UI),Z===i.UNSIGNED_SHORT&&(b=i.RGBA16UI),Z===i.UNSIGNED_INT&&(b=i.RGBA32UI),Z===i.BYTE&&(b=i.RGBA8I),Z===i.SHORT&&(b=i.RGBA16I),Z===i.INT&&(b=i.RGBA32I)),S===i.RGB&&(Z===i.UNSIGNED_SHORT&&I&&(b=I.RGB16_EXT),Z===i.SHORT&&I&&(b=I.RGB16_SNORM_EXT),Z===i.UNSIGNED_INT_5_9_9_9_REV&&(b=i.RGB9_E5),Z===i.UNSIGNED_INT_10F_11F_11F_REV&&(b=i.R11F_G11F_B10F)),S===i.RGBA){const w=Et?yr:be.getTransfer(ft);Z===i.FLOAT&&(b=i.RGBA32F),Z===i.HALF_FLOAT&&(b=i.RGBA16F),Z===i.UNSIGNED_BYTE&&(b=w===De?i.SRGB8_ALPHA8:i.RGBA8),Z===i.UNSIGNED_SHORT&&I&&(b=I.RGBA16_EXT),Z===i.SHORT&&I&&(b=I.RGBA16_SNORM_EXT),Z===i.UNSIGNED_SHORT_4_4_4_4&&(b=i.RGBA4),Z===i.UNSIGNED_SHORT_5_5_5_1&&(b=i.RGB5_A1)}return(b===i.R16F||b===i.R32F||b===i.RG16F||b===i.RG32F||b===i.RGBA16F||b===i.RGBA32F)&&t.get("EXT_color_buffer_float"),b}function _(C,S){let Z;return C?S===null||S===Wn||S===ns?Z=i.DEPTH24_STENCIL8:S===Pn?Z=i.DEPTH32F_STENCIL8:S===As&&(Z=i.DEPTH24_STENCIL8,ce("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===Wn||S===ns?Z=i.DEPTH_COMPONENT24:S===Pn?Z=i.DEPTH_COMPONENT32F:S===As&&(Z=i.DEPTH_COMPONENT16),Z}function T(C,S){return E(C)===!0||C.isFramebufferTexture&&C.minFilter!==tn&&C.minFilter!==pn?Math.log2(Math.max(S.width,S.height))+1:C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?S.mipmaps.length:1}function F(C){const S=new WeakRef(C);n.get(C).__ref=S,g.add(S),M.register(C,S,S)}function N(C){const S=n.get(C).__ref;S!==void 0&&(g.delete(S),M.unregister(S))}function B(C){V(C.target)}function G(C){D(C.target)}function V(C){C.removeEventListener("dispose",B),N(C),K(C),C.isVideoTexture&&u.delete(C),C.isHTMLTexture&&h.delete(C)}function D(C){C.removeEventListener("dispose",G),N(C),pt(C)}function z(){for(const C of g){const S=C.deref();S!==void 0&&(S.isRenderTarget===!0?D(S):V(S))}g.clear(),h.clear()}function K(C){const S=n.get(C);if(S.__webglInit===void 0)return;const Z=C.source,xt=d.get(Z);if(xt){const ft=xt[S.__cacheKey];ft.usedTimes--,ft.usedTimes===0&&q(C),Object.keys(xt).length===0&&d.delete(Z)}n.remove(C)}function q(C){const S=n.get(C);i.deleteTexture(S.__webglTexture);const Z=C.source,xt=d.get(Z);delete xt[S.__cacheKey],o.memory.textures--}function pt(C){const S=n.get(C);S.__depthDisposeCallback&&S.__depthDisposeCallback();const Z=C.depthTexture;if(Z&&Z.renderTarget===C&&V(Z),C.isWebGLCubeRenderTarget)for(let ft=0;ft<6;ft++){if(Array.isArray(S.__webglFramebuffer[ft]))for(let Et=0;Et<S.__webglFramebuffer[ft].length;Et++)i.deleteFramebuffer(S.__webglFramebuffer[ft][Et]);else i.deleteFramebuffer(S.__webglFramebuffer[ft]);S.__webglDepthbuffer&&i.deleteRenderbuffer(S.__webglDepthbuffer[ft])}else{if(Array.isArray(S.__webglFramebuffer))for(let ft=0;ft<S.__webglFramebuffer.length;ft++)i.deleteFramebuffer(S.__webglFramebuffer[ft]);else i.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&i.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&i.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let ft=0;ft<S.__webglColorRenderbuffer.length;ft++)S.__webglColorRenderbuffer[ft]&&i.deleteRenderbuffer(S.__webglColorRenderbuffer[ft]);S.__webglDepthRenderbuffer&&i.deleteRenderbuffer(S.__webglDepthRenderbuffer)}const xt=C.textures;for(let ft=0,Et=xt.length;ft<Et;ft++){const I=n.get(xt[ft]);I.__webglTexture&&(i.deleteTexture(I.__webglTexture),o.memory.textures--),n.remove(xt[ft])}n.remove(C)}let et=0;function ut(){et=0}function dt(){return et}function zt(C){et=C}function $t(){const C=et;return C>=s.maxTextures&&ce("WebGLTextures: Trying to use "+(C+1)+" texture units while this GPU supports only "+s.maxTextures),et+=1,C}function ot(C){const S=[];return S.push(C.wrapS),S.push(C.wrapT),S.push(C.wrapR||0),S.push(C.magFilter),S.push(C.minFilter),S.push(C.anisotropy),S.push(C.internalFormat),S.push(C.format),S.push(C.type),S.push(C.generateMipmaps),S.push(C.mipmapsAutoUpdate),S.push(C.premultiplyAlpha),S.push(C.flipY),S.push(C.unpackAlignment),S.push(C.colorSpace),S.join()}function At(C,S){const Z=n.get(C);if(C.isVideoTexture&&Ce(C),C.isRenderTargetTexture===!1&&C.isExternalTexture!==!0&&C.version>0&&Z.__version!==C.version){const xt=C.image;if(xt===null)ce("WebGLRenderer: Texture marked for update but no image data found.");else if(xt.complete===!1)ce("WebGLRenderer: Texture marked for update but image is incomplete");else{St(Z,C,S);return}}else C.isExternalTexture&&(Z.__webglTexture=C.sourceTexture?C.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,Z.__webglTexture,i.TEXTURE0+S)}function Bt(C,S){const Z=n.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&Z.__version!==C.version){St(Z,C,S);return}else C.isExternalTexture&&(Z.__webglTexture=C.sourceTexture?C.sourceTexture:null);e.bindTexture(i.TEXTURE_2D_ARRAY,Z.__webglTexture,i.TEXTURE0+S)}function mt(C,S){const Z=n.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&Z.__version!==C.version){St(Z,C,S);return}e.bindTexture(i.TEXTURE_3D,Z.__webglTexture,i.TEXTURE0+S)}function gt(C,S){const Z=n.get(C);if(C.version>0&&Z.__version!==C.version){Ut(Z,C,S);return}e.bindTexture(i.TEXTURE_CUBE_MAP,Z.__webglTexture,i.TEXTURE0+S)}const Gt={[ii]:i.REPEAT,[jn]:i.CLAMP_TO_EDGE,[go]:i.MIRRORED_REPEAT},Nt={[tn]:i.NEAREST,[wu]:i.NEAREST_MIPMAP_NEAREST,[Bs]:i.NEAREST_MIPMAP_LINEAR,[pn]:i.LINEAR,[Dr]:i.LINEAR_MIPMAP_NEAREST,[pi]:i.LINEAR_MIPMAP_LINEAR},Wt={[Cu]:i.NEVER,[fc]:i.ALWAYS,[Pu]:i.LESS,[uc]:i.LEQUAL,[Lu]:i.EQUAL,[hc]:i.GEQUAL,[Iu]:i.GREATER,[Du]:i.NOTEQUAL};function Xt(C,S){if(S.type===Pn&&t.has("OES_texture_float_linear")===!1&&(S.magFilter===pn||S.magFilter===Dr||S.magFilter===Bs||S.magFilter===pi||S.minFilter===pn||S.minFilter===Dr||S.minFilter===Bs||S.minFilter===pi)&&ce("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(C,i.TEXTURE_WRAP_S,Gt[S.wrapS]),i.texParameteri(C,i.TEXTURE_WRAP_T,Gt[S.wrapT]),(C===i.TEXTURE_3D||C===i.TEXTURE_2D_ARRAY)&&i.texParameteri(C,i.TEXTURE_WRAP_R,Gt[S.wrapR]),i.texParameteri(C,i.TEXTURE_MAG_FILTER,Nt[S.magFilter]),i.texParameteri(C,i.TEXTURE_MIN_FILTER,Nt[S.minFilter]),S.compareFunction&&(i.texParameteri(C,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(C,i.TEXTURE_COMPARE_FUNC,Wt[S.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===tn||S.minFilter!==Bs&&S.minFilter!==pi||S.type===Pn&&t.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||n.get(S).__currentAnisotropy){const Z=t.get("EXT_texture_filter_anisotropic");i.texParameterf(C,Z.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,s.getMaxAnisotropy())),n.get(S).__currentAnisotropy=S.anisotropy}}}function lt(C,S){let Z=!1;C.__webglInit===void 0&&(C.__webglInit=!0,S.addEventListener("dispose",B),F(S));const xt=S.source;let ft=d.get(xt);ft===void 0&&(ft={},d.set(xt,ft));const Et=ot(S);if(Et!==C.__cacheKey){ft[Et]===void 0&&(ft[Et]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,Z=!0),ft[Et].usedTimes++;const I=ft[C.__cacheKey];I!==void 0&&(ft[C.__cacheKey].usedTimes--,I.usedTimes===0&&q(S)),C.__cacheKey=Et,C.__webglTexture=ft[Et].texture}return Z}function at(C,S,Z){return Math.floor(Math.floor(C/Z)/S)}function Mt(C,S,Z,xt){const Et=C.updateRanges;if(Et.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,S.width,S.height,Z,xt,S.data);else{Et.sort((R,W)=>R.start-W.start);let I=0;for(let R=1;R<Et.length;R++){const W=Et[I],U=Et[R],st=W.start+W.count,ct=at(U.start,S.width,4),it=at(W.start,S.width,4);U.start<=st+1&&ct===it&&at(U.start+U.count-1,S.width,4)===ct?W.count=Math.max(W.count,U.start+U.count-W.start):(++I,Et[I]=U)}Et.length=I+1;const b=e.getParameter(i.UNPACK_ROW_LENGTH),w=e.getParameter(i.UNPACK_SKIP_PIXELS),X=e.getParameter(i.UNPACK_SKIP_ROWS);e.pixelStorei(i.UNPACK_ROW_LENGTH,S.width);for(let R=0,W=Et.length;R<W;R++){const U=Et[R],st=Math.floor(U.start/4),ct=Math.ceil(U.count/4),it=st%S.width,wt=Math.floor(st/S.width),Zt=ct,Y=1;e.pixelStorei(i.UNPACK_SKIP_PIXELS,it),e.pixelStorei(i.UNPACK_SKIP_ROWS,wt),e.texSubImage2D(i.TEXTURE_2D,0,it,wt,Zt,Y,Z,xt,S.data)}C.clearUpdateRanges(),e.pixelStorei(i.UNPACK_ROW_LENGTH,b),e.pixelStorei(i.UNPACK_SKIP_PIXELS,w),e.pixelStorei(i.UNPACK_SKIP_ROWS,X)}}function St(C,S,Z){let xt=i.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(xt=i.TEXTURE_2D_ARRAY),S.isData3DTexture&&(xt=i.TEXTURE_3D);const ft=lt(C,S),Et=S.source;e.bindTexture(xt,C.__webglTexture,i.TEXTURE0+Z);const I=n.get(Et);if(Et.version!==I.__version||ft===!0){if(e.activeTexture(i.TEXTURE0+Z),(typeof ImageBitmap<"u"&&S.image instanceof ImageBitmap)===!1){const Y=be.getPrimaries(be.workingColorSpace),ht=S.colorSpace===di?null:be.getPrimaries(S.colorSpace),Ct=S.colorSpace===di||Y===ht?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,S.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ct)}e.pixelStorei(i.UNPACK_ALIGNMENT,S.unpackAlignment);let w=x(S.image,!1,s.maxTextureSize);w=Ot(S,w);const X=r.convert(S.format,S.colorSpace),R=r.convert(S.type);let W=A(S.internalFormat,X,R,S.normalized,S.colorSpace,S.isVideoTexture);Xt(xt,S);let U;const st=S.mipmaps,ct=S.isVideoTexture!==!0,it=I.__version===void 0||ft===!0,wt=Et.dataReady,Zt=T(S,w);if(S.isDepthTexture)W=_(S.format===mi,S.type),it&&(ct?e.texStorage2D(i.TEXTURE_2D,1,W,w.width,w.height):e.texImage2D(i.TEXTURE_2D,0,W,w.width,w.height,0,X,R,null));else if(S.isDataTexture)if(st.length>0){ct&&it&&e.texStorage2D(i.TEXTURE_2D,Zt,W,st[0].width,st[0].height);for(let Y=0,ht=st.length;Y<ht;Y++)U=st[Y],ct?wt&&e.texSubImage2D(i.TEXTURE_2D,Y,0,0,U.width,U.height,X,R,U.data):e.texImage2D(i.TEXTURE_2D,Y,W,U.width,U.height,0,X,R,U.data);S.generateMipmaps=!1}else ct?(it&&e.texStorage2D(i.TEXTURE_2D,Zt,W,w.width,w.height),wt&&Mt(S,w,X,R)):e.texImage2D(i.TEXTURE_2D,0,W,w.width,w.height,0,X,R,w.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){ct&&it&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Zt,W,st[0].width,st[0].height,w.depth);for(let Y=0,ht=st.length;Y<ht;Y++)if(U=st[Y],S.format!==Hn)if(X!==null)if(ct){if(wt)if(S.layerUpdates.size>0){const Ct=_l(U.width,U.height,S.format,S.type);for(const vt of S.layerUpdates){const ie=U.data.subarray(vt*Ct/U.data.BYTES_PER_ELEMENT,(vt+1)*Ct/U.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,Y,0,0,vt,U.width,U.height,1,X,ie)}}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,Y,0,0,0,U.width,U.height,w.depth,X,U.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,Y,W,U.width,U.height,w.depth,0,U.data,0,0);else ce("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ct?wt&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,Y,0,0,0,U.width,U.height,w.depth,X,R,U.data):e.texImage3D(i.TEXTURE_2D_ARRAY,Y,W,U.width,U.height,w.depth,0,X,R,U.data);S.layerUpdates.size>0&&S.clearLayerUpdates()}else{ct&&it&&e.texStorage2D(i.TEXTURE_2D,Zt,W,st[0].width,st[0].height);for(let Y=0,ht=st.length;Y<ht;Y++)U=st[Y],S.format!==Hn?X!==null?ct?wt&&e.compressedTexSubImage2D(i.TEXTURE_2D,Y,0,0,U.width,U.height,X,U.data):e.compressedTexImage2D(i.TEXTURE_2D,Y,W,U.width,U.height,0,U.data):ce("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ct?wt&&e.texSubImage2D(i.TEXTURE_2D,Y,0,0,U.width,U.height,X,R,U.data):e.texImage2D(i.TEXTURE_2D,Y,W,U.width,U.height,0,X,R,U.data)}else if(S.isDataArrayTexture)if(ct){if(it&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Zt,W,w.width,w.height,w.depth),wt)if(S.layerUpdates.size>0){const Y=_l(w.width,w.height,S.format,S.type);for(const ht of S.layerUpdates){const Ct=w.data.subarray(ht*Y/w.data.BYTES_PER_ELEMENT,(ht+1)*Y/w.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,ht,w.width,w.height,1,X,R,Ct)}S.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,w.width,w.height,w.depth,X,R,w.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,W,w.width,w.height,w.depth,0,X,R,w.data);else if(S.isData3DTexture)ct?(it&&e.texStorage3D(i.TEXTURE_3D,Zt,W,w.width,w.height,w.depth),wt&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,w.width,w.height,w.depth,X,R,w.data)):e.texImage3D(i.TEXTURE_3D,0,W,w.width,w.height,w.depth,0,X,R,w.data);else if(S.isFramebufferTexture){if(it)if(ct)e.texStorage2D(i.TEXTURE_2D,Zt,W,w.width,w.height);else{let Y=w.width,ht=w.height;for(let Ct=0;Ct<Zt;Ct++)e.texImage2D(i.TEXTURE_2D,Ct,W,Y,ht,0,X,R,null),Y>>=1,ht>>=1}}else if(S.isHTMLTexture){if("texElementImage2D"in i){const Y=i.canvas;if(Y.hasAttribute("layoutsubtree")||Y.setAttribute("layoutsubtree","true"),w.parentNode!==Y){Y.appendChild(w),h.add(S),Y.onpaint=ht=>{const Ct=ht.changedElements;for(const vt of h)Ct.includes(vt.image)&&(vt.needsUpdate=!0)},Y.requestPaint();return}if(i.texElementImage2D.length===3)i.texElementImage2D(i.TEXTURE_2D,i.RGBA8,w);else{const Ct=i.RGBA,vt=i.RGBA,ie=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,0,Ct,vt,ie,w)}i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(st.length>0){if(ct&&it){const Y=ne(st[0]);e.texStorage2D(i.TEXTURE_2D,Zt,W,Y.width,Y.height)}for(let Y=0,ht=st.length;Y<ht;Y++)U=st[Y],ct?wt&&e.texSubImage2D(i.TEXTURE_2D,Y,0,0,X,R,U):e.texImage2D(i.TEXTURE_2D,Y,W,X,R,U);S.generateMipmaps=!1}else if(ct){if(it){const Y=ne(w);e.texStorage2D(i.TEXTURE_2D,Zt,W,Y.width,Y.height)}wt&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,X,R,w)}else e.texImage2D(i.TEXTURE_2D,0,W,X,R,w);E(S)&&S.mipmapsAutoUpdate===!0&&v(xt),I.__version=Et.version,S.onUpdate&&S.onUpdate(S)}C.__version=S.version}function Ut(C,S,Z){if(S.image.length!==6)return;const xt=lt(C,S),ft=S.source;e.bindTexture(i.TEXTURE_CUBE_MAP,C.__webglTexture,i.TEXTURE0+Z);const Et=n.get(ft);if(ft.version!==Et.__version||xt===!0){e.activeTexture(i.TEXTURE0+Z);const I=be.getPrimaries(be.workingColorSpace),b=S.colorSpace===di?null:be.getPrimaries(S.colorSpace),w=S.colorSpace===di||I===b?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,S.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),e.pixelStorei(i.UNPACK_ALIGNMENT,S.unpackAlignment),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,w);const X=S.isCompressedTexture||S.image[0].isCompressedTexture,R=S.image[0]&&S.image[0].isDataTexture,W=[];for(let vt=0;vt<6;vt++)!X&&!R?W[vt]=x(S.image[vt],!0,s.maxCubemapSize):W[vt]=R?S.image[vt].image:S.image[vt],W[vt]=Ot(S,W[vt]);const U=W[0],st=r.convert(S.format,S.colorSpace),ct=r.convert(S.type);let it=A(S.internalFormat,st,ct,S.normalized,S.colorSpace);const wt=S.isVideoTexture!==!0,Zt=Et.__version===void 0||xt===!0,Y=ft.dataReady;let ht=T(S,U);Xt(i.TEXTURE_CUBE_MAP,S);let Ct;if(S.isDepthTexture){if(it=_(S.format===mi,S.type),Zt)if(wt)e.texStorage2D(i.TEXTURE_CUBE_MAP,1,it,U.width,U.height);else for(let vt=0;vt<6;vt++)e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+vt,0,it,U.width,U.height,0,st,ct,null)}else if(X){wt&&Zt&&e.texStorage2D(i.TEXTURE_CUBE_MAP,ht,it,U.width,U.height);for(let vt=0;vt<6;vt++){Ct=W[vt].mipmaps;for(let ie=0;ie<Ct.length;ie++){const xe=Ct[ie];S.format!==Hn?st!==null?wt?Y&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+vt,ie,0,0,xe.width,xe.height,st,xe.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+vt,ie,it,xe.width,xe.height,0,xe.data):ce("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):wt?Y&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+vt,ie,0,0,xe.width,xe.height,st,ct,xe.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+vt,ie,it,xe.width,xe.height,0,st,ct,xe.data)}}}else{if(Ct=S.mipmaps,wt&&Zt){Ct.length>0&&ht++;const vt=ne(W[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,ht,it,vt.width,vt.height)}for(let vt=0;vt<6;vt++)if(R){wt?Y&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+vt,0,0,0,W[vt].width,W[vt].height,st,ct,W[vt].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+vt,0,it,W[vt].width,W[vt].height,0,st,ct,W[vt].data);for(let ie=0;ie<Ct.length;ie++){const ye=Ct[ie].image[vt].image;wt?Y&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+vt,ie+1,0,0,ye.width,ye.height,st,ct,ye.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+vt,ie+1,it,ye.width,ye.height,0,st,ct,ye.data)}}else{wt?Y&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+vt,0,0,0,st,ct,W[vt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+vt,0,it,st,ct,W[vt]);for(let ie=0;ie<Ct.length;ie++){const xe=Ct[ie];wt?Y&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+vt,ie+1,0,0,st,ct,xe.image[vt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+vt,ie+1,it,st,ct,xe.image[vt])}}}E(S)&&S.mipmapsAutoUpdate===!0&&v(i.TEXTURE_CUBE_MAP),Et.__version=ft.version,S.onUpdate&&S.onUpdate(S)}C.__version=S.version}function Tt(C,S,Z,xt,ft,Et){const I=r.convert(Z.format,Z.colorSpace),b=r.convert(Z.type),w=A(Z.internalFormat,I,b,Z.normalized,Z.colorSpace),X=n.get(S),R=n.get(Z);if(R.__renderTarget=S,!X.__hasExternalTextures){const W=Math.max(1,S.width>>Et),U=Math.max(1,S.height>>Et);ft===i.TEXTURE_3D||ft===i.TEXTURE_2D_ARRAY?e.texImage3D(ft,Et,w,W,U,S.depth,0,I,b,null):e.texImage2D(ft,Et,w,W,U,0,I,b,null)}e.bindFramebuffer(i.FRAMEBUFFER,C),bt(S)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,xt,ft,R.__webglTexture,0,_e(S)):(ft===i.TEXTURE_2D||ft>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&ft<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,xt,ft,R.__webglTexture,Et),e.bindFramebuffer(i.FRAMEBUFFER,null)}function te(C,S,Z){if(i.bindRenderbuffer(i.RENDERBUFFER,C),S.depthBuffer){const xt=S.depthTexture,ft=xt&&xt.isDepthTexture?xt.type:null,Et=_(S.stencilBuffer,ft),I=S.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;bt(S)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,_e(S),Et,S.width,S.height):Z?i.renderbufferStorageMultisample(i.RENDERBUFFER,_e(S),Et,S.width,S.height):i.renderbufferStorage(i.RENDERBUFFER,Et,S.width,S.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,I,i.RENDERBUFFER,C)}else{const xt=S.textures;for(let ft=0;ft<xt.length;ft++){const Et=xt[ft],I=r.convert(Et.format,Et.colorSpace),b=r.convert(Et.type),w=A(Et.internalFormat,I,b,Et.normalized,Et.colorSpace);bt(S)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,_e(S),w,S.width,S.height):Z?i.renderbufferStorageMultisample(i.RENDERBUFFER,_e(S),w,S.width,S.height):i.renderbufferStorage(i.RENDERBUFFER,w,S.width,S.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Ht(C,S,Z){const xt=S.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(i.FRAMEBUFFER,C),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");const ft=n.get(S.depthTexture);ft.__renderTarget=S;const Et=xt?S.depthTexture.image[0]:S.depthTexture.image;(!ft.__webglTexture||Et.width!==S.width||Et.height!==S.height)&&(Et.width=S.width,Et.height=S.height,S.depthTexture.needsUpdate=!0),xt?gt(S.depthTexture,0):At(S.depthTexture,0);const I=ft.__webglTexture,b=_e(S),w=xt?i.TEXTURE_CUBE_MAP_POSITIVE_X+Z:i.TEXTURE_2D,X=S.depthTexture.format===mi?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(S.depthTexture.format===xi)bt(S)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,X,w,I,0,b):i.framebufferTexture2D(i.FRAMEBUFFER,X,w,I,0);else if(S.depthTexture.format===mi)bt(S)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,X,w,I,0,b):i.framebufferTexture2D(i.FRAMEBUFFER,X,w,I,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Rt(C){const S=n.get(C),Z=C.isWebGLCubeRenderTarget===!0;if(S.__boundDepthTexture!==C.depthTexture){const xt=C.depthTexture;if(S.__depthDisposeCallback&&S.__depthDisposeCallback(),xt){const ft=()=>{delete S.__boundDepthTexture,delete S.__depthDisposeCallback,xt.removeEventListener("dispose",ft)};xt.addEventListener("dispose",ft),S.__depthDisposeCallback=ft}S.__boundDepthTexture=xt}if(C.depthTexture&&!S.__autoAllocateDepthBuffer)if(Z)for(let xt=0;xt<6;xt++)Ht(S.__webglFramebuffer[xt],C,xt);else C.texture.mipmaps.length>0?Ht(S.__webglFramebuffer[0],C,0):Ht(S.__webglFramebuffer,C,0);else if(Z){S.__webglDepthbuffer=[];for(let xt=0;xt<6;xt++)if(e.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer[xt]),S.__webglDepthbuffer[xt]===void 0)S.__webglDepthbuffer[xt]=i.createRenderbuffer(),te(S.__webglDepthbuffer[xt],C,!1);else{const ft=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Et=S.__webglDepthbuffer[xt];i.bindRenderbuffer(i.RENDERBUFFER,Et),i.framebufferRenderbuffer(i.FRAMEBUFFER,ft,i.RENDERBUFFER,Et)}}else if(C.texture.mipmaps.length>0?e.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer===void 0)S.__webglDepthbuffer=i.createRenderbuffer(),te(S.__webglDepthbuffer,C,!1);else{const ft=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Et=S.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,Et),i.framebufferRenderbuffer(i.FRAMEBUFFER,ft,i.RENDERBUFFER,Et)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function de(C,S,Z){const xt=n.get(C);S!==void 0&&Tt(xt.__webglFramebuffer,C,C.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),Z!==void 0&&Rt(C)}function he(C){const S=C.texture,Z=n.get(C),xt=n.get(S);C.addEventListener("dispose",G),F(C);const ft=C.textures,Et=C.isWebGLCubeRenderTarget===!0,I=ft.length>1;if(I||(xt.__webglTexture===void 0&&(xt.__webglTexture=i.createTexture()),xt.__version=S.version,o.memory.textures++),Et){Z.__webglFramebuffer=[];for(let b=0;b<6;b++)if(S.mipmaps.length>0){Z.__webglFramebuffer[b]=[];for(let w=0;w<S.mipmaps.length;w++)Z.__webglFramebuffer[b][w]=i.createFramebuffer()}else Z.__webglFramebuffer[b]=i.createFramebuffer()}else{if(S.mipmaps.length>0){Z.__webglFramebuffer=[];for(let b=0;b<S.mipmaps.length;b++)Z.__webglFramebuffer[b]=i.createFramebuffer()}else Z.__webglFramebuffer=i.createFramebuffer();if(I)for(let b=0,w=ft.length;b<w;b++){const X=n.get(ft[b]);X.__webglTexture===void 0&&(X.__webglTexture=i.createTexture(),o.memory.textures++)}if(C.samples>0&&bt(C)===!1){Z.__webglMultisampledFramebuffer=i.createFramebuffer(),Z.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,Z.__webglMultisampledFramebuffer);for(let b=0;b<ft.length;b++){const w=ft[b];Z.__webglColorRenderbuffer[b]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,Z.__webglColorRenderbuffer[b]);const X=r.convert(w.format,w.colorSpace),R=r.convert(w.type),W=A(w.internalFormat,X,R,w.normalized,w.colorSpace,C.isXRRenderTarget===!0),U=_e(C);i.renderbufferStorageMultisample(i.RENDERBUFFER,U,W,C.width,C.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+b,i.RENDERBUFFER,Z.__webglColorRenderbuffer[b])}i.bindRenderbuffer(i.RENDERBUFFER,null),C.depthBuffer&&(Z.__webglDepthRenderbuffer=i.createRenderbuffer(),te(Z.__webglDepthRenderbuffer,C,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(Et){e.bindTexture(i.TEXTURE_CUBE_MAP,xt.__webglTexture),Xt(i.TEXTURE_CUBE_MAP,S);for(let b=0;b<6;b++)if(S.mipmaps.length>0)for(let w=0;w<S.mipmaps.length;w++)Tt(Z.__webglFramebuffer[b][w],C,S,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+b,w);else Tt(Z.__webglFramebuffer[b],C,S,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+b,0);E(S)?v(i.TEXTURE_CUBE_MAP):S.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,S.mipmaps.length-1),e.unbindTexture()}else if(I){for(let b=0,w=ft.length;b<w;b++){const X=ft[b],R=n.get(X);let W=i.TEXTURE_2D;(C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(W=C.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(W,R.__webglTexture),Xt(W,X),Tt(Z.__webglFramebuffer,C,X,i.COLOR_ATTACHMENT0+b,W,0),E(X)&&v(W)}e.unbindTexture()}else{let b=i.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(b=C.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(b,xt.__webglTexture),Xt(b,S),S.mipmaps.length>0)for(let w=0;w<S.mipmaps.length;w++)Tt(Z.__webglFramebuffer[w],C,S,i.COLOR_ATTACHMENT0,b,w);else Tt(Z.__webglFramebuffer,C,S,i.COLOR_ATTACHMENT0,b,0);E(S)?v(b):S.mipmaps.length>0&&i.texParameteri(b,i.TEXTURE_MAX_LEVEL,S.mipmaps.length-1),e.unbindTexture()}C.depthBuffer&&Rt(C)}function k(C){const S=C.textures;for(let Z=0,xt=S.length;Z<xt;Z++){const ft=S[Z];if(E(ft)&&ft.mipmapsAutoUpdate===!0){const Et=L(C),I=n.get(ft).__webglTexture;e.bindTexture(Et,I),v(Et),e.unbindTexture()}}}const Me=[];function re(C){if(C.samples>0){if(bt(C)===!1){const S=C.textures,Z=C.width,xt=C.height;let ft=i.COLOR_BUFFER_BIT;const Et=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,I=n.get(C),b=S.length>1;if(b)for(let X=0;X<S.length;X++)e.bindFramebuffer(i.FRAMEBUFFER,I.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+X,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,I.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+X,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,I.__webglMultisampledFramebuffer),C.texture.mipmaps.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,I.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,I.__webglFramebuffer);for(let X=0;X<S.length;X++){if(C.resolveDepthBuffer&&(C.depthBuffer&&(ft|=i.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&(ft|=i.STENCIL_BUFFER_BIT)),b){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,I.__webglColorRenderbuffer[X]);const R=n.get(S[X]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,R,0)}i.blitFramebuffer(0,0,Z,xt,0,0,Z,xt,ft,i.NEAREST),l===!0&&(Me.length=0,Me.push(i.COLOR_ATTACHMENT0+X),C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&Me.push(Et),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Me))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),b)for(let X=0;X<S.length;X++){e.bindFramebuffer(i.FRAMEBUFFER,I.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+X,i.RENDERBUFFER,I.__webglColorRenderbuffer[X]);const R=n.get(S[X]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,I.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+X,i.TEXTURE_2D,R,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,I.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&l){const S=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[S])}}}function _e(C){return Math.min(s.maxSamples,C.samples)}function bt(C){const S=n.get(C);return C.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function Ce(C){const S=o.render.frame;u.get(C)!==S&&(u.set(C,S),C.update())}function Ot(C,S){const Z=C.colorSpace,xt=C.format,ft=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||Z!==Sr&&Z!==di&&(be.getTransfer(Z)===De?(xt!==Hn||ft!==_n)&&ce("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Pe("WebGLTextures: Unsupported texture color space:",Z)),S}function ne(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(c.width=C.naturalWidth||C.width,c.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(c.width=C.displayWidth,c.height=C.displayHeight):(c.width=C.width,c.height=C.height),c}this.allocateTextureUnit=$t,this.resetTextureUnits=ut,this.getTextureUnits=dt,this.setTextureUnits=zt,this.setTexture2D=At,this.setTexture2DArray=Bt,this.setTexture3D=mt,this.setTextureCube=gt,this.rebindTextures=de,this.setupRenderTarget=he,this.updateRenderTargetMipmap=k,this.updateMultisampleRenderTarget=re,this.setupDepthRenderbuffer=Rt,this.setupFrameBufferTexture=Tt,this.useMultisampledRTT=bt,this.dispose=z}function j0(i,t){function e(n,s=di){let r;const o=be.getTransfer(s);if(n===_n)return i.UNSIGNED_BYTE;if(n===ia)return i.UNSIGNED_SHORT_4_4_4_4;if(n===sa)return i.UNSIGNED_SHORT_5_5_5_1;if(n===oc)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===ac)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===sc)return i.BYTE;if(n===rc)return i.SHORT;if(n===As)return i.UNSIGNED_SHORT;if(n===na)return i.INT;if(n===Wn)return i.UNSIGNED_INT;if(n===Pn)return i.FLOAT;if(n===Xn)return i.HALF_FLOAT;if(n===lc)return i.ALPHA;if(n===cc)return i.RGB;if(n===Hn)return i.RGBA;if(n===xi)return i.DEPTH_COMPONENT;if(n===mi)return i.DEPTH_STENCIL;if(n===ra)return i.RED;if(n===oa)return i.RED_INTEGER;if(n===Pi)return i.RG;if(n===aa)return i.RG_INTEGER;if(n===la)return i.RGBA_INTEGER;if(n===hr||n===fr||n===dr||n===pr)if(o===De)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===hr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===fr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===dr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===pr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===hr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===fr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===dr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===pr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===_o||n===xo||n===vo||n===Mo)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===_o)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===xo)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===vo)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Mo)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===So||n===yo||n===Eo||n===To||n===wo||n===vr||n===bo)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===So||n===yo)return o===De?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Eo)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===To)return r.COMPRESSED_R11_EAC;if(n===wo)return r.COMPRESSED_SIGNED_R11_EAC;if(n===vr)return r.COMPRESSED_RG11_EAC;if(n===bo)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Ao||n===Ro||n===Co||n===Po||n===Lo||n===Io||n===Do||n===No||n===Uo||n===Fo||n===Oo||n===Bo||n===zo||n===Go)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Ao)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Ro)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Co)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Po)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Lo)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Io)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Do)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===No)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Uo)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Fo)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Oo)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Bo)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===zo)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Go)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Ho||n===ko||n===Vo)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Ho)return o===De?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===ko)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Vo)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Wo||n===Xo||n===Mr||n===qo)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Wo)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Xo)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Mr)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===qo)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===ns?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}const tg=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,eg=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class ng{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){const n=new bc(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new Ii({vertexShader:tg,fragmentShader:eg,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Qt(new Fe(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class ig extends Di{constructor(t,e){super();const n=this;let s=null,r=1,o=null,a="local-floor",l=1,c=null,u=null,h=null,f=null,d=null,g=null;const M=typeof XRWebGLBinding<"u",m=new ng,p={},x=e.getContextAttributes();let E=null,v=null;const L=[],A=[],_=new It;let T=null,F=null;const N=new Sn;N.viewport=new He;const B=new Sn;B.viewport=new He;const G=[N,B],V=new pf;let D=null,z=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(ot){let At=L[ot];return At===void 0&&(At=new Gr,L[ot]=At),At.getTargetRaySpace()},this.getControllerGrip=function(ot){let At=L[ot];return At===void 0&&(At=new Gr,L[ot]=At),At.getGripSpace()},this.getHand=function(ot){let At=L[ot];return At===void 0&&(At=new Gr,L[ot]=At),At.getHandSpace()};function K(ot){const At=A.indexOf(ot.inputSource);if(At===-1)return;const Bt=L[At];Bt!==void 0&&(Bt.update(ot.inputSource,ot.frame,c||o),Bt.dispatchEvent({type:ot.type,data:ot.inputSource}))}function q(){s.removeEventListener("select",K),s.removeEventListener("selectstart",K),s.removeEventListener("selectend",K),s.removeEventListener("squeeze",K),s.removeEventListener("squeezestart",K),s.removeEventListener("squeezeend",K),s.removeEventListener("end",q),s.removeEventListener("inputsourceschange",pt);for(let ot=0;ot<L.length;ot++){const At=A[ot];At!==null&&(A[ot]=null,L[ot].disconnect(At))}D=null,z=null,m.reset();for(const ot in p)delete p[ot];if(t.setRenderTarget(E),d=null,f=null,h=null,s=null,v=null,$t.stop(),n.isPresenting=!1,t.setPixelRatio(T),t.setSize(_.width,_.height,!1),F!==null){const ot=F.camera;ot.fov=F.fov,ot.zoom=F.zoom,ot.updateProjectionMatrix(),F=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(ot){r=ot,n.isPresenting===!0&&ce("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(ot){a=ot,n.isPresenting===!0&&ce("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(ot){c=ot},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return h===null&&M&&(h=new XRWebGLBinding(s,e)),h},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(ot){if(s=ot,s!==null){if(E=t.getRenderTarget(),s.addEventListener("select",K),s.addEventListener("selectstart",K),s.addEventListener("selectend",K),s.addEventListener("squeeze",K),s.addEventListener("squeezestart",K),s.addEventListener("squeezeend",K),s.addEventListener("end",q),s.addEventListener("inputsourceschange",pt),x.xrCompatible!==!0&&await e.makeXRCompatible(),T=t.getPixelRatio(),t.getSize(_),M&&"createProjectionLayer"in XRWebGLBinding.prototype){let Bt=null,mt=null,gt=null;x.depth&&(gt=x.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Bt=x.stencil?mi:xi,mt=x.stencil?ns:Wn);const Gt={colorFormat:e.RGBA8,depthFormat:gt,scaleFactor:r};h=this.getBinding(),f=h.createProjectionLayer(Gt),s.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),v=new Vn(f.textureWidth,f.textureHeight,{format:Hn,type:_n,depthTexture:new is(f.textureWidth,f.textureHeight,mt,void 0,void 0,void 0,void 0,void 0,void 0,Bt),stencilBuffer:x.stencil,colorSpace:t.outputColorSpace,samples:x.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{const Bt={antialias:x.antialias,alpha:!0,depth:x.depth,stencil:x.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,e,Bt),s.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),v=new Vn(d.framebufferWidth,d.framebufferHeight,{format:Hn,type:_n,colorSpace:t.outputColorSpace,stencilBuffer:x.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}v.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),$t.setContext(s),$t.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function pt(ot){for(let At=0;At<ot.removed.length;At++){const Bt=ot.removed[At],mt=A.indexOf(Bt);mt>=0&&(A[mt]=null,L[mt].disconnect(Bt))}for(let At=0;At<ot.added.length;At++){const Bt=ot.added[At];let mt=A.indexOf(Bt);if(mt===-1){for(let Gt=0;Gt<L.length;Gt++)if(Gt>=A.length){A.push(Bt),mt=Gt;break}else if(A[Gt]===null){A[Gt]=Bt,mt=Gt;break}if(mt===-1)break}const gt=L[mt];gt&&gt.connect(Bt)}}function et(ot,At){At===null?ot.matrixWorld.copy(ot.matrix):ot.matrixWorld.multiplyMatrices(At.matrixWorld,ot.matrix),ot.matrixWorldInverse.copy(ot.matrixWorld).invert()}this.updateCamera=function(ot){if(s===null)return;let At=ot.near,Bt=ot.far;m.texture!==null&&(m.depthNear>0&&(At=m.depthNear),m.depthFar>0&&(Bt=m.depthFar)),V.near=B.near=N.near=At,V.far=B.far=N.far=Bt,(D!==V.near||z!==V.far)&&(s.updateRenderState({depthNear:V.near,depthFar:V.far}),D=V.near,z=V.far),V.layers.mask=ot.layers.mask|6,N.layers.mask=V.layers.mask&-5,B.layers.mask=V.layers.mask&-3;const mt=ot.parent,gt=V.cameras;et(V,mt);for(let Gt=0;Gt<gt.length;Gt++)et(gt[Gt],mt);V.projectionMatrix.copy(N.projectionMatrix),V.projectionMatrixInverse.copy(N.projectionMatrixInverse),F===null&&ot.isPerspectiveCamera&&(F={camera:ot,fov:ot.fov,zoom:ot.zoom}),ut(ot,V,mt)};function ut(ot,At,Bt){Bt===null?ot.matrix.copy(At.matrixWorld):(ot.matrix.copy(Bt.matrixWorld),ot.matrix.invert(),ot.matrix.multiply(At.matrixWorld)),ot.matrix.decompose(ot.position,ot.quaternion,ot.scale),ot.updateMatrixWorld(!0),ot.projectionMatrix.copy(At.projectionMatrix),ot.projectionMatrixInverse.copy(At.projectionMatrixInverse),ot.isPerspectiveCamera&&(ot.fov=Ps*2*Math.atan(1/ot.projectionMatrix.elements[5]),ot.zoom=1)}this.getCamera=function(){return V},this.getFoveation=function(){if(!(f===null&&d===null))return l},this.setFoveation=function(ot){l=ot,f!==null&&(f.fixedFoveation=ot),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=ot)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(V)},this.getCameraTexture=function(ot){return p[ot]};let dt=null;function zt(ot,At){if(u=At.getViewerPose(c||o),g=At,u!==null){const Bt=u.views;d!==null&&(t.setRenderTargetFramebuffer(v,d.framebuffer),t.setRenderTarget(v));let mt=!1;Bt.length!==V.cameras.length&&(V.cameras.length=0,mt=!0);for(let Wt=0;Wt<Bt.length;Wt++){const Xt=Bt[Wt];let lt=null;if(d!==null)lt=d.getViewport(Xt);else{const Mt=h.getViewSubImage(f,Xt);lt=Mt.viewport,Wt===0&&(t.setRenderTargetTextures(v,Mt.colorTexture,Mt.depthStencilTexture),t.setRenderTarget(v))}let at=G[Wt];at===void 0&&(at=new Sn,at.layers.enable(Wt),at.viewport=new He,G[Wt]=at),at.matrix.fromArray(Xt.transform.matrix),at.matrix.decompose(at.position,at.quaternion,at.scale),at.projectionMatrix.fromArray(Xt.projectionMatrix),at.projectionMatrixInverse.copy(at.projectionMatrix).invert(),at.viewport.set(lt.x,lt.y,lt.width,lt.height),Wt===0&&(V.matrix.copy(at.matrix),V.matrix.decompose(V.position,V.quaternion,V.scale)),mt===!0&&V.cameras.push(at)}const gt=s.enabledFeatures;if(gt&&gt.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&M){h=n.getBinding();const Wt=h.getDepthInformation(Bt[0]);Wt&&Wt.isValid&&Wt.texture&&m.init(Wt,s.renderState)}if(gt&&gt.includes("camera-access")&&M){t.state.unbindTexture(),h=n.getBinding();for(let Wt=0;Wt<Bt.length;Wt++){const Xt=Bt[Wt].camera;if(Xt){let lt=p[Xt];lt||(lt=new bc,p[Xt]=lt);const at=h.getCameraImage(Xt);lt.sourceTexture=at}}}}for(let Bt=0;Bt<L.length;Bt++){const mt=A[Bt],gt=L[Bt];mt!==null&&gt!==void 0&&gt.update(mt,At,c||o)}dt&&dt(ot,At),At.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:At}),g=null}const $t=new Hc;$t.setAnimationLoop(zt),this.setAnimationLoop=function(ot){dt=ot},this.dispose=function(){}}}const sg=new Le,Kc=new fe;Kc.set(-1,0,0,0,1,0,0,0,1);function rg(i,t){function e(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function n(m,p){p.color.getRGB(m.fogColor.value,Uc(i)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function s(m,p,x,E,v){p.isNodeMaterial?p.uniformsNeedUpdate=!1:p.isMeshBasicMaterial?r(m,p):p.isMeshLambertMaterial?(r(m,p),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)):p.isMeshToonMaterial?(r(m,p),h(m,p)):p.isMeshPhongMaterial?(r(m,p),u(m,p),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)):p.isMeshStandardMaterial?(r(m,p),f(m,p),p.isMeshPhysicalMaterial&&d(m,p,v)):p.isMeshMatcapMaterial?(r(m,p),g(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),M(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(o(m,p),p.isLineDashedMaterial&&a(m,p)):p.isPointsMaterial?l(m,p,x,E):p.isSpriteMaterial?c(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,e(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===an&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,e(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===an&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,e(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,e(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);const x=t.get(p),E=x.envMap,v=x.envMapRotation;E&&(m.envMap.value=E,m.envMapRotation.value.setFromMatrix4(sg.makeRotationFromEuler(v)).transpose(),E.isCubeTexture&&E.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(Kc),m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,m.aoMapTransform))}function o(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform))}function a(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function l(m,p,x,E){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*x,m.scale.value=E*.5,p.map&&(m.map.value=p.map,e(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function c(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function u(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function h(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function f(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function d(m,p,x){m.ior.value=p.ior,p.diffuseRoughness>0&&(m.diffuseRoughness.value=p.diffuseRoughness,p.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=p.diffuseRoughnessMap,e(p.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===an&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.retroreflectivity>0&&(m.retroreflectivity.value=p.retroreflectivity),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=p.iridescenceThicknessMaximum,p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=x.texture,m.transmissionSamplerSize.value.set(x.width,x.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function M(m,p){const x=t.get(p).light;m.referencePosition.value.setFromMatrixPosition(x.matrixWorld),m.nearDistance.value=x.shadow.camera.near,m.farDistance.value=x.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function og(i,t,e,n){let s={},r={};function o(x,E){const v=E.program;n.uniformBlockBinding(x,v,s[x.id])}function a(x,E){let v=s[x.id];v===void 0&&(g(x),v=l(x),s[x.id]=v,x.addEventListener("dispose",m));const L=E.program;n.updateUBOMapping(x,L);const A=t.render.frame;r[x.id]!==A&&(c(x),r[x.id]=A)}function l(x){const E=i.createBuffer(),v=x.__size,L=x.usage;return i.bindBuffer(i.UNIFORM_BUFFER,E),i.bufferData(i.UNIFORM_BUFFER,v,L),i.bindBuffer(i.UNIFORM_BUFFER,null),E}function c(x){const E=s[x.id],v=x.uniforms,L=x.__cache;i.bindBuffer(i.UNIFORM_BUFFER,E);for(let A=0,_=v.length;A<_;A++){const T=v[A];if(Array.isArray(T))for(let F=0,N=T.length;F<N;F++)u(T[F],A,F,L);else u(T,A,0,L)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function u(x,E,v,L){if(f(x,E,v,L)===!0){const A=x.__offset,_=x.value;if(Array.isArray(_)){let T=0;for(let F=0;F<_.length;F++){const N=_[F],B=M(N,!0);h(N,x.__data,T),T+=B.storage/Float32Array.BYTES_PER_ELEMENT}}else h(_,x.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,A,x.__data)}}function h(x,E,v){typeof x=="number"||typeof x=="boolean"?E[v]=x:x.isMatrix3?(E[v]=x.elements[0],E[v+1]=x.elements[1],E[v+2]=x.elements[2],E[v+3]=0,E[v+4]=x.elements[3],E[v+5]=x.elements[4],E[v+6]=x.elements[5],E[v+7]=0,E[v+8]=x.elements[6],E[v+9]=x.elements[7],E[v+10]=x.elements[8],E[v+11]=0):ArrayBuffer.isView(x)?E.set(x.subarray(0,E.length-v),v):x.toArray(E,v)}function f(x,E,v,L){const A=x.value,_=E+"_"+v;if(Array.isArray(A)){L[_]===void 0&&(L[_]=[]);const T=L[_];let F=!1;for(let N=0;N<A.length;N++)d(A[N],T,N)===!0&&(F=!0);return F}return d(A,L,_)}function d(x,E,v){if(E[v]===void 0)return typeof x=="number"||typeof x=="boolean"?E[v]=x:ArrayBuffer.isView(x)?E[v]=x.slice():E[v]=x.clone(),!0;{const L=E[v];if(typeof x=="number"||typeof x=="boolean"){if(L!==x)return E[v]=x,!0}else{if(ArrayBuffer.isView(x))return!0;if(L.equals(x)===!1)return L.copy(x),!0}}return!1}function g(x){const E=x.uniforms;let v=0;const L=16;for(let _=0,T=E.length;_<T;_++){const F=Array.isArray(E[_])?E[_]:[E[_]];for(let N=0,B=F.length;N<B;N++){const G=F[N],V=Array.isArray(G.value)?G.value:[G.value],D=Array.isArray(E[_])||Array.isArray(G.value);let z=v;for(let q=0,pt=V.length;q<pt;q++){const et=V[q],ut=M(et,D),dt=v%L,zt=dt%ut.boundary,$t=dt+zt;v+=zt,$t!==0&&L-$t<ut.storage&&(v+=L-$t),q===0&&(z=v),v+=ut.storage}const K=G.type==="int"?Int32Array:G.type==="uint"?Uint32Array:Float32Array;G.__data=new K((v-z)/Float32Array.BYTES_PER_ELEMENT),G.__offset=z}}const A=v%L;return A>0&&(v+=L-A),x.__size=v,x.__cache={},this}function M(x,E){const v={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(v.boundary=4,v.storage=4):x.isVector2?(v.boundary=8,v.storage=8):x.isVector3||x.isColor?(v.boundary=16,v.storage=12):x.isVector4?(v.boundary=16,v.storage=16):x.isMatrix3?(v.boundary=16,v.storage=48):x.isMatrix4?(v.boundary=16,v.storage=64):x.isTexture?ce("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(x)?(v.boundary=16,v.storage=x.byteLength):ce("WebGLRenderer: Unsupported uniform value type.",x),E===!0&&(v.boundary=16,v.storage=Math.ceil(v.storage/16)*16),v}function m(x){const E=x.target;E.removeEventListener("dispose",m),i.deleteBuffer(s[E.id]),delete s[E.id],delete r[E.id]}function p(){for(const x in s)i.deleteBuffer(s[x]);s={},r={}}return{bind:o,update:a,dispose:p}}const ag=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]);let Bn=null;function lg(){return Bn===null&&(Bn=new yc(ag,16,16,Pi,Xn),Bn.name="DFG_LUT",Bn.minFilter=pn,Bn.magFilter=pn,Bn.wrapS=jn,Bn.wrapT=jn,Bn.generateMipmaps=!1,Bn.needsUpdate=!0),Bn}class cg{constructor(t={}){const{canvas:e=Fu(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:f=!1,outputBufferType:d=_n}=t;this.isWebGLRenderer=!0;let g;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");g=n.getContextAttributes().alpha}else g=o;const M=d,m=new Set([la,aa,oa]),p=new Set([_n,Wn,As,ns,ia,sa]),x=new Uint32Array(4),E=new Int32Array(4),v={textures:[],min:[],max:[],resolution:[]};let L=null,A=null;const _=[],T=[];let F=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ei,this.toneMappingExposure=1,this.transmissionResolutionScale=1;const N=this;let B=!1,G=null,V=null,D=null,z=null;this._outputColorSpace=Te;let K=0,q=0,pt=null,et=-1,ut=null;const dt=new He,zt=new He;let $t=null;const ot=new Ae(0);let At=0,Bt=e.width,mt=e.height,gt=1,Gt=null,Nt=null;const Wt=new He(0,0,Bt,mt),Xt=new He(0,0,Bt,mt);let lt=!1;const at=new Ls,Mt=new pa;let St=!1,Ut=!1;const Tt=new Le,te=new O,Ht=new He,Rt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let de=!1;function he(){return pt===null?gt:1}let k=n;function Me(y,H){return e.getContext(y,H)}let re,_e,bt,Ce,Ot,ne,C,S,Z,xt,ft,Et,I,b,w,X,R,W,U,st,ct,it,wt;try{const y={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:u,failIfMajorPerformanceCaveat:h};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${ta}`),e.addEventListener("webglcontextlost",ht,!1),e.addEventListener("webglcontextrestored",Ct,!1),e.addEventListener("webglcontextcreationerror",vt,!1),k===null){const H="webgl2";if(k=Me(H,y),k===null)throw Me(H)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Zt()}catch(y){throw e.removeEventListener("webglcontextlost",ht,!1),e.removeEventListener("webglcontextrestored",Ct,!1),e.removeEventListener("webglcontextcreationerror",vt,!1),Pe("WebGLRenderer: "+y.message),y}function Zt(){re=new fm(k),re.init(),ct=new j0(k,re),_e=new em(k,re,t,ct),bt=new K0(k,re),_e.reversedDepthBuffer&&f&&bt.buffers.depth.setReversed(!0),V=k.createFramebuffer(),D=k.createFramebuffer(),z=k.createFramebuffer(),Ce=new mm(k),Ot=new O0,ne=new Q0(k,re,bt,Ot,_e,ct,Ce),C=new hm(N),S=new _f(k),it=new jp(k,S),Z=new dm(k,S,Ce,it),xt=new _m(k,Z,S,it,Ce),W=new gm(k,_e,ne),w=new nm(Ot),ft=new F0(N,C,re,_e,it,w),Et=new rg(N,Ot),I=new z0,b=new X0(re),R=new Qp(N,C,bt,xt,g,l),X=new $0(N,xt,_e),wt=new og(k,Ce,_e,bt),U=new tm(k,re,Ce),st=new pm(k,re,Ce),Ce.programs=ft.programs,N.capabilities=_e,N.extensions=re,N.properties=Ot,N.renderLists=I,N.shadowMap=X,N.state=bt,N.info=Ce}M!==_n&&(F=new vm(M,e.width,e.height,a,s,r));const Y=new ig(N,k);this.xr=Y,this.getContext=function(){return k},this.getContextAttributes=function(){return k.getContextAttributes()},this.forceContextLoss=function(){const y=re.get("WEBGL_lose_context");y&&y.loseContext()},this.forceContextRestore=function(){const y=re.get("WEBGL_lose_context");y&&y.restoreContext()},this.getPixelRatio=function(){return gt},this.setPixelRatio=function(y){y!==void 0&&(gt=y,this.setSize(Bt,mt,!1))},this.getSize=function(y){return y.set(Bt,mt)},this.setSize=function(y,H,tt=!0){if(Y.isPresenting){ce("WebGLRenderer: Can't change size while VR device is presenting.");return}Bt=y,mt=H,e.width=Math.floor(y*gt),e.height=Math.floor(H*gt),tt===!0&&(e.style.width=y+"px",e.style.height=H+"px"),F!==null&&F.setSize(e.width,e.height),this.setViewport(0,0,y,H)},this.getDrawingBufferSize=function(y){return y.set(Bt*gt,mt*gt).floor()},this.setDrawingBufferSize=function(y,H,tt){Bt=y,mt=H,gt=tt,e.width=Math.floor(y*tt),e.height=Math.floor(H*tt),this.setViewport(0,0,y,H)},this.setEffects=function(y){if(M===_n){Pe("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(y){for(let H=0;H<y.length;H++)if(y[H].isOutputPass===!0){ce("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}F.setEffects(y||[])},this.getCurrentViewport=function(y){return y.copy(dt)},this.getViewport=function(y){return y.copy(Wt)},this.setViewport=function(y,H,tt,J){y.isVector4?Wt.set(y.x,y.y,y.z,y.w):Wt.set(y,H,tt,J),bt.viewport(dt.copy(Wt).multiplyScalar(he()).round())},this.getScissor=function(y){return y.copy(Xt)},this.setScissor=function(y,H,tt,J){y.isVector4?Xt.set(y.x,y.y,y.z,y.w):Xt.set(y,H,tt,J),bt.scissor(zt.copy(Xt).multiplyScalar(he()).round())},this.getScissorTest=function(){return lt},this.setScissorTest=function(y){bt.setScissorTest(lt=y)},this.setOpaqueSort=function(y){Gt=y},this.setTransparentSort=function(y){Nt=y},this.getClearColor=function(y){return y.copy(R.getClearColor())},this.setClearColor=function(){R.setClearColor(...arguments)},this.getClearAlpha=function(){return R.getClearAlpha()},this.setClearAlpha=function(){R.setClearAlpha(...arguments)},this.clear=function(y=!0,H=!0,tt=!0){let J=0;if(y){let $=!1;if(pt!==null){const Ft=pt.texture.format;$=m.has(Ft)}if($){const Ft=pt.texture.type,Kt=p.has(Ft),Dt=R.getClearColor(),kt=R.getClearAlpha(),P=Dt.r,Q=Dt.g,rt=Dt.b;Kt?(x[0]=P,x[1]=Q,x[2]=rt,x[3]=kt,k.clearBufferuiv(k.COLOR,0,x)):(E[0]=P,E[1]=Q,E[2]=rt,E[3]=kt,k.clearBufferiv(k.COLOR,0,E))}else J|=k.COLOR_BUFFER_BIT}H&&(J|=k.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),tt&&(J|=k.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),J!==0&&k.clear(J)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(y){y.setRenderer(this),G=y},this.dispose=function(){e.removeEventListener("webglcontextlost",ht,!1),e.removeEventListener("webglcontextrestored",Ct,!1),e.removeEventListener("webglcontextcreationerror",vt,!1),R.dispose(),I.dispose(),b.dispose(),ne.dispose(),Ot.dispose(),C.dispose(),xt.dispose(),Z.dispose(),it.dispose(),wt.dispose(),ft.dispose(),Y.dispose(),Y.removeEventListener("sessionstart",nt),Y.removeEventListener("sessionend",Yt),jt.stop()};function ht(y){y.preventDefault(),Ua("WebGLRenderer: Context Lost."),B=!0}function Ct(){Ua("WebGLRenderer: Context Restored."),B=!1;const y=Ce.autoReset,H=X.enabled,tt=X.autoUpdate,J=X.needsUpdate,$=X.type;Zt(),Ce.autoReset=y,X.enabled=H,X.autoUpdate=tt,X.needsUpdate=J,X.type=$}function vt(y){Pe("WebGLRenderer: A WebGL context could not be created. Reason: ",y.statusMessage)}function ie(y){const H=y.target;H.removeEventListener("dispose",ie),xe(H)}function xe(y){ye(y),Ot.remove(y)}function ye(y){const H=Ot.get(y).programs;H!==void 0&&(H.forEach(function(tt){ft.releaseProgram(tt)}),y.isShaderMaterial&&ft.releaseShaderCache(y))}this.renderBufferDirect=function(y,H,tt,J,$,Ft){H===null&&(H=Rt);const Kt=$.isMesh&&$.matrixWorld.determinantAffine()<0,Dt=vi(y,H,tt,J,$);bt.setMaterial(J,Kt);let kt=tt.index,P=1;if(J.wireframe===!0){if(kt=Z.getWireframeAttribute(tt),kt===void 0)return;P=2}const Q=tt.drawRange,rt=tt.attributes.position;let j=Q.start*P,_t=(Q.start+Q.count)*P;Ft!==null&&(j=Math.max(j,Ft.start*P),_t=Math.min(_t,(Ft.start+Ft.count)*P)),kt!==null?(j=Math.max(j,0),_t=Math.min(_t,kt.count)):rt!=null&&(j=Math.max(j,0),_t=Math.min(_t,rt.count));const yt=_t-j;if(yt<0||yt===1/0)return;it.setup($,J,Dt,tt,kt);let Lt,qt=U;if(kt!==null&&(Lt=S.get(kt),qt=st,qt.setIndex(Lt)),$.isMesh)J.wireframe===!0?(bt.setLineWidth(J.wireframeLinewidth*he()),qt.setMode(k.LINES)):qt.setMode(k.TRIANGLES);else if($.isLine){let se=J.linewidth;se===void 0&&(se=1),bt.setLineWidth(se*he()),$.isLineSegments?qt.setMode(k.LINES):$.isLineLoop?qt.setMode(k.LINE_LOOP):qt.setMode(k.LINE_STRIP)}else $.isPoints?qt.setMode(k.POINTS):$.isSprite&&qt.setMode(k.TRIANGLES);if($.isBatchedMesh)if(re.get("WEBGL_multi_draw"))qt.renderMultiDraw($._multiDrawStarts,$._multiDrawCounts,$._multiDrawCount);else{const se=$._multiDrawStarts,Pt=$._multiDrawCounts,Ie=$._multiDrawCount,Se=kt?S.get(kt).bytesPerElement:1,sn=Ot.get(J).currentProgram.getUniforms();for(let Oe=0;Oe<Ie;Oe++)sn.setValue(k,"_gl_DrawID",Oe),qt.render(se[Oe]/Se,Pt[Oe])}else if($.isInstancedMesh)qt.renderInstances(j,yt,$.count);else if(tt.isInstancedBufferGeometry){const se=tt._maxInstanceCount!==void 0?tt._maxInstanceCount:1/0,Pt=Math.min(tt.instanceCount,se);qt.renderInstances(j,yt,Pt)}else qt.render(j,yt)};function Ve(y,H,tt,J){G!==null&&y.isNodeMaterial&&G.setObject(J,y),St===!0&&w.setState(y,tt,!1),y.transparent===!0&&y.side===we&&y.forceSinglePass===!1?(y.side=an,y.needsUpdate=!0,pe(y,H,J),y.side=Ci,y.needsUpdate=!0,pe(y,H,J),y.side=we):pe(y,H,J)}this.compile=function(y,H,tt=null){tt===null&&(tt=y),G!==null&&G.renderStart(y,H,tt),A=b.get(tt),A.init(H),T.push(A),tt.traverseVisible(function($){$.isLight&&$.layers.test(H.layers)&&(A.pushLight($),$.castShadow&&A.pushShadow($))}),y!==tt&&y.traverseVisible(function($){$.isLight&&$.layers.test(H.layers)&&(A.pushLight($),$.castShadow&&A.pushShadow($))}),A.setupLights(),G!==null&&G.updateLights(A.state.lightsArray),Ut=this.localClippingEnabled,St=w.init(this.clippingPlanes,Ut),St===!0&&w.setGlobalState(this.clippingPlanes,H),G!==null&&X.render(A.state.shadowsArray,tt,H);const J=new Set;return y.traverse(function($){if(!($.isMesh||$.isPoints||$.isLine||$.isSprite))return;const Ft=$.material;if(Ft)if(Array.isArray(Ft))for(let Kt=0;Kt<Ft.length;Kt++){const Dt=Ft[Kt];Ve(Dt,tt,H,$),J.add(Dt)}else Ve(Ft,tt,H,$),J.add(Ft)}),A=T.pop(),G!==null&&G.renderEnd(),J},this.compileAsync=function(y,H,tt=null){const J=this.compile(y,H,tt);return new Promise($=>{function Ft(){if(J.forEach(function(Kt){const kt=Ot.get(Kt).currentProgram;(kt===void 0||kt.isReady())&&J.delete(Kt)}),J.size===0){$(y);return}setTimeout(Ft,10)}re.get("KHR_parallel_shader_compile")!==null?Ft():setTimeout(Ft,10)})};let fn=null;function xn(y){fn&&fn(y)}function nt(){jt.stop()}function Yt(){jt.start()}const jt=new Hc;jt.setAnimationLoop(xn),typeof self<"u"&&jt.setContext(self),this.setAnimationLoop=function(y){fn=y,Y.setAnimationLoop(y),y===null?jt.stop():jt.start()},Y.addEventListener("sessionstart",nt),Y.addEventListener("sessionend",Yt),this.render=function(y,H){if(H!==void 0&&H.isCamera!==!0){Pe("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(B===!0)return;G!==null&&G.renderStart(y,H);const tt=Y.enabled===!0&&Y.isPresenting===!0,J=F!==null&&(pt===null||tt)&&F.begin(N,pt);if(y.matrixWorldAutoUpdate===!0&&y.updateMatrixWorld(),H.parent===null&&H.matrixWorldAutoUpdate===!0&&H.updateMatrixWorld(),Y.enabled===!0&&Y.isPresenting===!0&&(F===null||F.isCompositing()===!1)&&(Y.cameraAutoUpdate===!0&&Y.updateCamera(H),H=Y.getCamera()),y.isScene===!0&&y.onBeforeRender(N,y,H,pt),A=b.get(y,T.length),A.init(H),A.state.textureUnits=ne.getTextureUnits(),T.push(A),Tt.multiplyMatrices(H.projectionMatrix,H.matrixWorldInverse),H.isArrayCamera?Mt.setFromArrayCamera(H):at.setFromProjectionMatrix(Tt,Ln,H.reversedDepth),Ut=this.localClippingEnabled,St=w.init(this.clippingPlanes,Ut),L=I.get(y,_.length),L.init(),_.push(L),this.info.render.frame++,Y.enabled===!0&&Y.isPresenting===!0){const Kt=N.xr.getDepthSensingMesh();Kt!==null&&oe(Kt,H,-1/0,N.sortObjects)}oe(y,H,0,N.sortObjects),L.finish(),G!==null&&G.updateLights(A.state.lightsArray),N.sortObjects===!0&&L.sort(Gt,Nt),de=Y.enabled===!1||Y.isPresenting===!1||Y.hasDepthSensing()===!1,de&&R.addToRenderList(L,y),this.info.autoReset===!0&&this.info.reset(),St===!0&&w.beginShadows();const $=A.state.shadowsArray;if(X.render($,y,H),St===!0&&w.endShadows(),(J&&F.hasRenderPass())===!1){const Kt=L.opaque,Dt=L.transmissive;if(A.setupLights(),H.isArrayCamera){const kt=H.cameras;if(Dt.length>0)for(let P=0,Q=kt.length;P<Q;P++){const rt=kt[P];Ne(Kt,Dt,y,rt)}de&&R.render(y);for(let P=0,Q=kt.length;P<Q;P++){const rt=kt[P];ee(L,y,rt,rt.viewport)}}else Dt.length>0&&Ne(Kt,Dt,y,H),de&&R.render(y),ee(L,y,H)}pt!==null&&q===0&&(ne.updateMultisampleRenderTarget(pt),ne.updateRenderTargetMipmap(pt)),J&&F.end(N),y.isScene===!0&&y.onAfterRender(N,y,H),it.resetDefaultState(),et=-1,ut=null,T.pop(),T.length>0?(A=T[T.length-1],ne.setTextureUnits(A.state.textureUnits),St===!0&&w.setGlobalState(N.clippingPlanes,A.state.camera)):A=null,_.pop(),_.length>0?L=_[_.length-1]:L=null,G!==null&&G.renderEnd()};function oe(y,H,tt,J){if(y.visible===!1)return;if(y.layers.test(H.layers)){if(y.isGroup)tt=y.renderOrder;else if(y.isLOD)y.autoUpdate===!0&&y.update(H);else if(y.isLight)A.pushLight(y),y.castShadow&&A.pushShadow(y);else if(y.isSprite){const Kt=H.isArrayCamera?Mt:at;if(!y.frustumCulled||y.intersectsFrustum(Kt)){J&&Ht.setFromMatrixPosition(y.matrixWorld).applyMatrix4(Tt);const Dt=xt.update(y),kt=y.material;kt.visible&&L.push(y,Dt,kt,tt,Ht.z,null,H)}}else if(y.isMesh||y.isLine||y.isPoints){const Kt=H.isArrayCamera?Mt:at;if(!y.frustumCulled||y.intersectsFrustum(Kt)){const Dt=xt.update(y),kt=y.material;if(J&&(y.boundingSphere!==void 0?(y.boundingSphere===null&&y.computeBoundingSphere(),Ht.copy(y.boundingSphere.center)):(Dt.boundingSphere===null&&Dt.computeBoundingSphere(),Ht.copy(Dt.boundingSphere.center)),Ht.applyMatrix4(y.matrixWorld).applyMatrix4(Tt)),Array.isArray(kt)){const P=Dt.groups;for(let Q=0,rt=P.length;Q<rt;Q++){const j=P[Q],_t=kt[j.materialIndex];_t&&_t.visible&&L.push(y,Dt,_t,tt,Ht.z,j,H)}}else kt.visible&&L.push(y,Dt,kt,tt,Ht.z,null,H)}}}const Ft=y.children;for(let Kt=0,Dt=Ft.length;Kt<Dt;Kt++)oe(Ft[Kt],H,tt,J)}function ee(y,H,tt,J){const{opaque:$,transmissive:Ft,transparent:Kt}=y;A.setupLightsView(tt),St===!0&&w.setGlobalState(N.clippingPlanes,tt),J&&bt.viewport(dt.copy(J)),$.length>0&&me($,H,tt),Ft.length>0&&me(Ft,H,tt),Kt.length>0&&me(Kt,H,tt),bt.buffers.depth.setTest(!0),bt.buffers.depth.setMask(!0),bt.buffers.color.setMask(!0),bt.setPolygonOffset(!1)}function Ne(y,H,tt,J){if((tt.isScene===!0?tt.overrideMaterial:null)!==null)return;if(A.state.transmissionRenderTarget[J.id]===void 0){const j=re.has("EXT_color_buffer_half_float")||re.has("EXT_color_buffer_float");A.state.transmissionRenderTarget[J.id]=new Vn(1,1,{generateMipmaps:!0,type:j?Xn:_n,minFilter:pi,samples:Math.max(4,_e.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:be.workingColorSpace})}const Ft=A.state.transmissionRenderTarget[J.id],Kt=J.viewport||dt;Ft.setSize(Kt.z*N.transmissionResolutionScale,Kt.w*N.transmissionResolutionScale);const Dt=N.getRenderTarget(),kt=N.getActiveCubeFace(),P=N.getActiveMipmapLevel();N.setRenderTarget(Ft),N.getClearColor(ot),At=N.getClearAlpha(),At<1&&N.setClearColor(16777215,.5),N.clear(),de&&R.render(tt);const Q=N.toneMapping;N.toneMapping=ei;const rt=J.viewport;if(J.viewport!==void 0&&(J.viewport=void 0),A.setupLightsView(J),St===!0&&w.setGlobalState(N.clippingPlanes,J),me(y,tt,J),ne.updateMultisampleRenderTarget(Ft),ne.updateRenderTargetMipmap(Ft),re.has("WEBGL_multisampled_render_to_texture")===!1){let j=!1;for(let _t=0,yt=H.length;_t<yt;_t++){const Lt=H[_t],{object:qt,geometry:se,material:Pt,group:Ie}=Lt;if(Pt.side===we&&qt.layers.test(J.layers)){const Se=Pt.side;Pt.side=an,Pt.needsUpdate=!0,Jt(qt,tt,J,se,Pt,Ie),Pt.side=Se,Pt.needsUpdate=!0,j=!0}}j===!0&&(ne.updateMultisampleRenderTarget(Ft),ne.updateRenderTargetMipmap(Ft))}N.setRenderTarget(Dt,kt,P),N.setClearColor(ot,At),rt!==void 0&&(J.viewport=rt),N.toneMapping=Q}function me(y,H,tt){const J=H.isScene===!0?H.overrideMaterial:null;for(let $=0,Ft=y.length;$<Ft;$++){const Kt=y[$],{object:Dt,geometry:kt,group:P}=Kt;let Q=Kt.material;Q.allowOverride===!0&&J!==null&&(Q=J),Dt.layers.test(tt.layers)&&Jt(Dt,H,tt,kt,Q,P)}}function Jt(y,H,tt,J,$,Ft){G!==null&&$.isNodeMaterial&&G.setObject(y,$),y.onBeforeRender(N,H,tt,J,$,Ft),y.modelViewMatrix.multiplyMatrices(tt.matrixWorldInverse,y.matrixWorld),y.normalMatrix.getNormalMatrix(y.modelViewMatrix),$.onBeforeRender(N,H,tt,J,y,Ft),$.transparent===!0&&$.side===we&&$.forceSinglePass===!1?($.side=an,$.needsUpdate=!0,N.renderBufferDirect(tt,H,J,$,y,Ft),$.side=Ci,$.needsUpdate=!0,N.renderBufferDirect(tt,H,J,$,y,Ft),$.side=we):N.renderBufferDirect(tt,H,J,$,y,Ft),y.onAfterRender(N,H,tt,J,$,Ft)}function ue(y){let H=0;for(const tt of y)tt.texture!==null&&H++;return H}function pe(y,H,tt){H.isScene!==!0&&(H=Rt);const J=Ot.get(y),$=A.state.lights,Ft=A.state.shadowsArray,Kt=$.state.version,Dt=ft.getParameters(y,$.state,Ft,H,tt,A.state.lightProbeGridArray),kt=ft.getProgramCacheKey(Dt);let P=J.programs;J.environment=y.isMeshStandardMaterial||y.isMeshLambertMaterial||y.isMeshPhongMaterial?H.environment:null,J.fog=H.fog;const Q=y.isMeshStandardMaterial||y.isMeshLambertMaterial&&!y.envMap||y.isMeshPhongMaterial&&!y.envMap;J.envMap=C.get(y.envMap||J.environment,Q),J.envMapRotation=J.environment!==null&&y.envMap===null?H.environmentRotation:y.envMapRotation,P===void 0&&(y.addEventListener("dispose",ie),P=new Map,J.programs=P,J.programVariants=new Map);let rt=P.get(kt);if(rt!==void 0){if(J.currentProgram===rt&&J.lightsStateVersion===Kt)return vn(y,Dt),rt}else Dt.uniforms=ft.getUniforms(y),G!==null&&y.isNodeMaterial&&G.build(y,tt,Dt),y.onBeforeCompile(Dt,N),rt=ft.acquireProgram(Dt,kt),P.set(kt,rt),J.uniforms=Dt.uniforms;const j=J.uniforms;return(!y.isShaderMaterial&&!y.isRawShaderMaterial||y.clipping===!0)&&(j.clippingPlanes=w.uniform),vn(y,Dt),J.needsLights=Mi(y),J.lightsStateVersion=Kt,J.needsLights&&(j.ambientLightColor.value=$.state.ambient,j.lightProbe.value=$.state.probe,j.sunLights.value=$.state.sun,j.sunLightShadows.value=$.state.sunShadow,j.directionalLights.value=$.state.directional,j.directionalLightShadows.value=$.state.directionalShadow,j.spotLights.value=$.state.spot,j.spotLightShadows.value=$.state.spotShadow,j.rectAreaLights.value=$.state.rectArea,j.ltc_1.value=$.state.rectAreaLTC1,j.ltc_2.value=$.state.rectAreaLTC2,j.pointLights.value=$.state.point,j.pointLightShadows.value=$.state.pointShadow,j.hemisphereLights.value=$.state.hemi,j.sunShadowMatrix.value=$.state.sunShadowMatrix,j.sunShadowCascade.value=$.state.sunShadowCascade,j.directionalShadowMatrix.value=$.state.directionalShadowMatrix,j.spotLightMatrix.value=$.state.spotLightMatrix,j.spotLightMap.value=$.state.spotLightMap,j.pointShadowMatrix.value=$.state.pointShadowMatrix),J.numLightProbeGrids=ue(A.state.lightProbeGridArray),J.currentProgram=rt,J.uniformsList=null,rt}function Be(y,H,tt,J,$){const Ft=Ot.get(y),Kt=Ft.currentProgram.id+","+J+","+$;let Dt=Ft.programVariants.get(Kt);return Dt===void 0?(Dt=pe(y,H,tt),Ft.programVariants.set(Kt,Dt)):(Ft.currentProgram=Dt,Ft.uniformsList=null,Ft.outputColorSpace=J,Ft.toneMapping=$),Dt}function ze(y){if(y.uniformsList===null){const H=y.currentProgram.getUniforms();y.uniformsList=_r.seqWithValue(H.seq,y.uniforms)}return y.uniformsList}function vn(y,H){const tt=Ot.get(y);tt.outputColorSpace=H.outputColorSpace,tt.batching=H.batching,tt.batchingColor=H.batchingColor,tt.instancing=H.instancing,tt.instancingColor=H.instancingColor,tt.instancingMorph=H.instancingMorph,tt.skinning=H.skinning,tt.morphTargets=H.morphTargets,tt.morphNormals=H.morphNormals,tt.morphColors=H.morphColors,tt.morphTargetsCount=H.morphTargetsCount,tt.numClippingPlanes=H.numClippingPlanes,tt.numIntersection=H.numClipIntersection,tt.vertexAlphas=H.vertexAlphas,tt.vertexTangents=H.vertexTangents,tt.toneMapping=H.toneMapping}function vi(y,H,tt,J,$){H.isScene!==!0&&(H=Rt),ne.resetTextureUnits();const Ft=H.fog,Kt=J.isMeshStandardMaterial||J.isMeshLambertMaterial||J.isMeshPhongMaterial?H.environment:null,Dt=pt===null?N.outputColorSpace:pt.isXRRenderTarget===!0?pt.texture.colorSpace:be.workingColorSpace,kt=J.isMeshStandardMaterial||J.isMeshLambertMaterial&&!J.envMap||J.isMeshPhongMaterial&&!J.envMap,P=C.get(J.envMap||Kt,kt),Q=J.vertexColors===!0&&!!tt.attributes.color&&tt.attributes.color.itemSize===4,rt=!!tt.attributes.tangent&&(!!J.normalMap||J.anisotropy>0),j=!!tt.morphAttributes.position,_t=!!tt.morphAttributes.normal,yt=!!tt.morphAttributes.color;let Lt=ei;J.toneMapped&&(pt===null||pt.isXRRenderTarget===!0)&&(Lt=N.toneMapping);const qt=tt.morphAttributes.position||tt.morphAttributes.normal||tt.morphAttributes.color,se=qt!==void 0?qt.length:0,Pt=Ot.get(J),Ie=A.state.lights;if(St===!0&&(Ut===!0||y!==ut)){const Ge=y===ut&&J.id===et;w.setState(J,y,Ge)}let Se=!1,sn=!1;J.version===Pt.__version?Pt.needsLights&&Pt.lightsStateVersion!==Ie.state.version||$.isBatchedMesh&&Pt.batching===!1||!$.isBatchedMesh&&Pt.batching===!0||$.isBatchedMesh&&Pt.batchingColor===!0&&$._colorsTexture===null||$.isBatchedMesh&&Pt.batchingColor===!1&&$._colorsTexture!==null||$.isInstancedMesh&&Pt.instancing===!1||!$.isInstancedMesh&&Pt.instancing===!0||$.isSkinnedMesh&&Pt.skinning===!1||!$.isSkinnedMesh&&Pt.skinning===!0||$.isInstancedMesh&&Pt.instancingColor===!0&&$.instanceColor===null||$.isInstancedMesh&&Pt.instancingColor===!1&&$.instanceColor!==null||$.isInstancedMesh&&Pt.instancingMorph===!0&&$.morphTexture===null||$.isInstancedMesh&&Pt.instancingMorph===!1&&$.morphTexture!==null||Pt.envMap!==P||J.fog===!0&&Pt.fog!==Ft||Pt.numClippingPlanes!==void 0&&(Pt.numClippingPlanes!==w.numPlanes||Pt.numIntersection!==w.numIntersection)||Pt.vertexAlphas!==Q||Pt.vertexTangents!==rt||Pt.morphTargets!==j||Pt.morphNormals!==_t||Pt.morphColors!==yt||Pt.morphTargetsCount!==se||Pt.numLightProbeGrids!==ue(A.state.lightProbeGridArray)?Se=!0:(Pt.outputColorSpace!==Dt||Pt.toneMapping!==Lt)&&(sn=!0):(Se=!0,Pt.__version=J.version);let Oe=Pt.currentProgram;(Se===!0||sn===!0)&&(Oe=sn===!0?Be(J,H,$,Dt,Lt):pe(J,H,$),G&&J.isNodeMaterial&&G.onUpdateProgram(J,Oe,Pt));let Nn=!1,En=!1,Un=!1;const Ee=Oe.getUniforms(),qe=Pt.uniforms;if(bt.useProgram(Oe.program)&&(Nn=!0,En=!0,Un=!0),J.id!==et&&(et=J.id,En=!0),Nn||ut!==y){bt.buffers.depth.getReversed()&&y.reversedDepth!==!0&&(y._reversedDepth=!0,y.updateProjectionMatrix()),Ee.setValue(k,"projectionMatrix",y.projectionMatrix),Ee.setValue(k,"viewMatrix",y.matrixWorldInverse);const $e=Ee.map.cameraPosition;$e!==void 0&&$e.setValue(k,te.setFromMatrixPosition(y.matrixWorld)),_e.logarithmicDepthBuffer&&Ee.setValue(k,"logDepthBufFC",2/(Math.log(y.far+1)/Math.LN2)),(J.isMeshPhongMaterial||J.isMeshToonMaterial||J.isMeshLambertMaterial||J.isMeshBasicMaterial||J.isMeshStandardMaterial||J.isShaderMaterial)&&Ee.setValue(k,"isOrthographic",y.isOrthographicCamera===!0),ut!==y&&(ut=y,En=!0,Un=!0)}if(Pt.needsLights&&(Ie.state.sunShadowMap.length>0&&Ee.setValue(k,"sunShadowMap",Ie.state.sunShadowMap,ne),Ie.state.directionalShadowMap.length>0&&Ee.setValue(k,"directionalShadowMap",Ie.state.directionalShadowMap,ne),Ie.state.spotShadowMap.length>0&&Ee.setValue(k,"spotShadowMap",Ie.state.spotShadowMap,ne),Ie.state.pointShadowMap.length>0&&Ee.setValue(k,"pointShadowMap",Ie.state.pointShadowMap,ne)),$.isSkinnedMesh){Ee.setOptional(k,$,"bindMatrix"),Ee.setOptional(k,$,"bindMatrixInverse");const Ge=$.skeleton;Ge&&(Ge.boneTexture===null&&Ge.computeBoneTexture(),Ee.setValue(k,"boneTexture",Ge.boneTexture,ne))}$.isBatchedMesh&&(Ee.setOptional(k,$,"batchingTexture"),Ee.setValue(k,"batchingTexture",$._matricesTexture,ne),Ee.setOptional(k,$,"batchingIdTexture"),Ee.setValue(k,"batchingIdTexture",$._indirectTexture,ne),Ee.setOptional(k,$,"batchingColorTexture"),$._colorsTexture!==null&&Ee.setValue(k,"batchingColorTexture",$._colorsTexture,ne));const Tn=tt.morphAttributes;if((Tn.position!==void 0||Tn.normal!==void 0||Tn.color!==void 0)&&W.update($,tt,Oe),(En||Pt.receiveShadow!==$.receiveShadow)&&(Pt.receiveShadow=$.receiveShadow,Ee.setValue(k,"receiveShadow",$.receiveShadow)),(J.isMeshStandardMaterial||J.isMeshLambertMaterial||J.isMeshPhongMaterial)&&J.envMap===null&&H.environment!==null&&(qe.envMapIntensity.value=H.environmentIntensity),qe.dfgLUT!==void 0&&(qe.dfgLUT.value=lg()),En){if(Ee.setValue(k,"toneMappingExposure",N.toneMappingExposure),Pt.needsLights&&Dn(qe,Un),Ft&&J.fog===!0&&Et.refreshFogUniforms(qe,Ft),Et.refreshMaterialUniforms(qe,J,gt,mt,A.state.transmissionRenderTarget[y.id]),Pt.needsLights&&Pt.numLightProbeGrids>0){const Ge=v;let $e=0;for(const Yn of A.state.lightProbeGridArray)Yn.texture!==null&&(Ge.textures[$e]=Yn.texture,Ge.min[$e]=Yn.boundingBox.min,Ge.max[$e]=Yn.boundingBox.max,Ge.resolution[$e]=Yn.resolution,$e++);for(const Yn in Ge)Ge[Yn].length=$e;qe.probesSH.value=Ge.textures,qe.probesMin.value=Ge.min,qe.probesMax.value=Ge.max,qe.probesResolution.value=Ge.resolution}_r.upload(k,ze(Pt),qe,ne)}if(J.isShaderMaterial&&J.uniformsNeedUpdate===!0&&(_r.upload(k,ze(Pt),qe,ne),J.uniformsNeedUpdate=!1),J.isSpriteMaterial&&Ee.setValue(k,"center",$.center),Ee.setValue(k,"modelViewMatrix",$.modelViewMatrix),Ee.setValue(k,"normalMatrix",$.normalMatrix),Ee.setValue(k,"modelMatrix",$.matrixWorld),J.uniformsGroups!==void 0){const Ge=J.uniformsGroups;for(let $e=0,Yn=Ge.length;$e<Yn;$e++){const Ca=Ge[$e];wt.update(Ca,Oe),wt.bind(Ca,Oe)}}return Oe}function Dn(y,H){y.ambientLightColor.needsUpdate=H,y.lightProbe.needsUpdate=H,y.sunLights.needsUpdate=H,y.sunLightShadows.needsUpdate=H,y.directionalLights.needsUpdate=H,y.directionalLightShadows.needsUpdate=H,y.pointLights.needsUpdate=H,y.pointLightShadows.needsUpdate=H,y.spotLights.needsUpdate=H,y.spotLightShadows.needsUpdate=H,y.rectAreaLights.needsUpdate=H,y.hemisphereLights.needsUpdate=H}function Mi(y){return y.isMeshLambertMaterial||y.isMeshToonMaterial||y.isMeshPhongMaterial||y.isMeshStandardMaterial||y.isShadowMaterial||y.isShaderMaterial&&y.lights===!0}this.getActiveCubeFace=function(){return K},this.getActiveMipmapLevel=function(){return q},this.getRenderTarget=function(){return pt},this.setRenderTargetTextures=function(y,H,tt){const J=Ot.get(y);J.__autoAllocateDepthBuffer=y.resolveDepthBuffer===!1,J.__autoAllocateDepthBuffer===!1&&(J.__useRenderToTexture=!1),Ot.get(y.texture).__webglTexture=H,Ot.get(y.depthTexture).__webglTexture=J.__autoAllocateDepthBuffer?void 0:tt,J.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(y,H){const tt=Ot.get(y);tt.__webglFramebuffer=H,tt.__useDefaultFramebuffer=H===void 0},this.setRenderTarget=function(y,H=0,tt=0){pt=y,K=H,q=tt;let J=null,$=!1,Ft=!1;if(y){const Dt=Ot.get(y);if(Dt.__useDefaultFramebuffer!==void 0){bt.bindFramebuffer(k.FRAMEBUFFER,Dt.__webglFramebuffer),dt.copy(y.viewport),zt.copy(y.scissor),$t=y.scissorTest,bt.viewport(dt),bt.scissor(zt),bt.setScissorTest($t),et=-1;return}else if(Dt.__webglFramebuffer===void 0)ne.setupRenderTarget(y);else if(Dt.__hasExternalTextures)ne.rebindTextures(y,Ot.get(y.texture).__webglTexture,Ot.get(y.depthTexture).__webglTexture);else if(y.depthBuffer){const Q=y.depthTexture;if(Dt.__boundDepthTexture!==Q){if(Q!==null&&Ot.has(Q)&&(y.width!==Q.image.width||y.height!==Q.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");ne.setupDepthRenderbuffer(y)}}const kt=y.texture;(kt.isData3DTexture||kt.isDataArrayTexture||kt.isCompressedArrayTexture)&&(Ft=!0);const P=Ot.get(y).__webglFramebuffer;y.isWebGLCubeRenderTarget?(Array.isArray(P[H])?J=P[H][tt]:J=P[H],$=!0):y.samples>0&&ne.useMultisampledRTT(y)===!1?J=Ot.get(y).__webglMultisampledFramebuffer:Array.isArray(P)?J=P[tt]:J=P,dt.copy(y.viewport),zt.copy(y.scissor),$t=y.scissorTest}else dt.copy(Wt).multiplyScalar(gt).floor(),zt.copy(Xt).multiplyScalar(gt).floor(),$t=lt;if(tt!==0&&(J=V),bt.bindFramebuffer(k.FRAMEBUFFER,J)&&bt.drawBuffers(y,J),bt.viewport(dt),bt.scissor(zt),bt.setScissorTest($t),$){const Dt=Ot.get(y.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_CUBE_MAP_POSITIVE_X+H,Dt.__webglTexture,tt)}else if(Ft){const Dt=H;for(let kt=0;kt<y.textures.length;kt++){const P=Ot.get(y.textures[kt]);k.framebufferTextureLayer(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0+kt,P.__webglTexture,tt,Dt)}}else if(y!==null&&tt!==0){const Dt=Ot.get(y.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,Dt.__webglTexture,tt)}et=-1};function ri(y){const H=Ot.get(y);return(H.__readFormat!==y.format||H.__readType!==y.type)&&(H.__readFormat=y.format,H.__readType=y.type,H.__formatReadable=_e.textureFormatReadable(y.format),H.__typeReadable=_e.textureTypeReadable(y.type)),H}this.readRenderTargetPixels=function(y,H,tt,J,$,Ft,Kt,Dt=0){if(!(y&&y.isWebGLRenderTarget)){Pe("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let kt=Ot.get(y).__webglFramebuffer;if(y.isWebGLCubeRenderTarget&&Kt!==void 0&&(kt=kt[Kt],Array.isArray(kt)&&(kt=kt[0])),kt){bt.bindFramebuffer(k.FRAMEBUFFER,kt);try{const P=y.textures[Dt],Q=P.format,rt=P.type;y.textures.length>1&&k.readBuffer(k.COLOR_ATTACHMENT0+Dt);const j=ri(P);if(j.__formatReadable===!1){Pe("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(j.__typeReadable===!1){Pe("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}H>=0&&H<=y.width-J&&tt>=0&&tt<=y.height-$&&k.readPixels(H,tt,J,$,ct.convert(Q),ct.convert(rt),Ft)}finally{const P=pt!==null?Ot.get(pt).__webglFramebuffer:null;bt.bindFramebuffer(k.FRAMEBUFFER,P)}}},this.readRenderTargetPixelsAsync=async function(y,H,tt,J,$,Ft,Kt,Dt=0){if(!(y&&y.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let kt=Ot.get(y).__webglFramebuffer;if(y.isWebGLCubeRenderTarget&&Kt!==void 0&&(kt=kt[Kt],Array.isArray(kt)&&(kt=kt[0])),kt)if(H>=0&&H<=y.width-J&&tt>=0&&tt<=y.height-$){bt.bindFramebuffer(k.FRAMEBUFFER,kt);const P=y.textures[Dt],Q=P.format,rt=P.type;y.textures.length>1&&k.readBuffer(k.COLOR_ATTACHMENT0+Dt);const j=ri(P);if(j.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(j.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");const _t=k.createBuffer();k.bindBuffer(k.PIXEL_PACK_BUFFER,_t),k.bufferData(k.PIXEL_PACK_BUFFER,Ft.byteLength,k.STREAM_READ),k.readPixels(H,tt,J,$,ct.convert(Q),ct.convert(rt),0),k.bindBuffer(k.PIXEL_PACK_BUFFER,null);const yt=pt!==null?Ot.get(pt).__webglFramebuffer:null;bt.bindFramebuffer(k.FRAMEBUFFER,yt);const Lt=k.fenceSync(k.SYNC_GPU_COMMANDS_COMPLETE,0);return k.flush(),await Ou(k,Lt,4),k.bindBuffer(k.PIXEL_PACK_BUFFER,_t),k.getBufferSubData(k.PIXEL_PACK_BUFFER,0,Ft),k.bindBuffer(k.PIXEL_PACK_BUFFER,null),k.deleteBuffer(_t),k.deleteSync(Lt),Ft}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(y,H=null,tt=0){const J=Math.pow(2,-tt),$=Math.floor(y.image.width*J),Ft=Math.floor(y.image.height*J),Kt=H!==null?H.x:0,Dt=H!==null?H.y:0;ne.setTexture2D(y,0),k.copyTexSubImage2D(k.TEXTURE_2D,tt,0,0,Kt,Dt,$,Ft),bt.unbindTexture()},this.copyTextureToTexture=function(y,H,tt=null,J=null,$=0,Ft=0){let Kt,Dt,kt,P,Q,rt,j,_t,yt;const Lt=y.isCompressedTexture?y.mipmaps[Ft]:y.image;if(tt!==null)Kt=tt.max.x-tt.min.x,Dt=tt.max.y-tt.min.y,kt=tt.isBox3?tt.max.z-tt.min.z:1,P=tt.min.x,Q=tt.min.y,rt=tt.isBox3?tt.min.z:0;else{const Ee=Math.pow(2,-$);Kt=Math.floor(Lt.width*Ee),Dt=Math.floor(Lt.height*Ee),y.isDataArrayTexture?kt=Lt.depth:y.isData3DTexture?kt=Math.floor(Lt.depth*Ee):kt=1,P=0,Q=0,rt=0}J!==null?(j=J.x,_t=J.y,yt=J.z):(j=0,_t=0,yt=0);const qt=ct.convert(H.format),se=ct.convert(H.type);let Pt;H.isData3DTexture?(ne.setTexture3D(H,0),Pt=k.TEXTURE_3D):H.isDataArrayTexture||H.isCompressedArrayTexture?(ne.setTexture2DArray(H,0),Pt=k.TEXTURE_2D_ARRAY):(ne.setTexture2D(H,0),Pt=k.TEXTURE_2D),bt.activeTexture(k.TEXTURE0),bt.pixelStorei(k.UNPACK_FLIP_Y_WEBGL,H.flipY),bt.pixelStorei(k.UNPACK_PREMULTIPLY_ALPHA_WEBGL,H.premultiplyAlpha),bt.pixelStorei(k.UNPACK_ALIGNMENT,H.unpackAlignment);const Ie=bt.getParameter(k.UNPACK_ROW_LENGTH),Se=bt.getParameter(k.UNPACK_IMAGE_HEIGHT),sn=bt.getParameter(k.UNPACK_SKIP_PIXELS),Oe=bt.getParameter(k.UNPACK_SKIP_ROWS),Nn=bt.getParameter(k.UNPACK_SKIP_IMAGES);bt.pixelStorei(k.UNPACK_ROW_LENGTH,Lt.width),bt.pixelStorei(k.UNPACK_IMAGE_HEIGHT,Lt.height),bt.pixelStorei(k.UNPACK_SKIP_PIXELS,P),bt.pixelStorei(k.UNPACK_SKIP_ROWS,Q),bt.pixelStorei(k.UNPACK_SKIP_IMAGES,rt);const En=y.isDataArrayTexture||y.isData3DTexture,Un=H.isDataArrayTexture||H.isData3DTexture;if(y.isDepthTexture){const Ee=Ot.get(y),qe=Ot.get(H),Tn=Ot.get(Ee.__renderTarget),Ge=Ot.get(qe.__renderTarget);bt.bindFramebuffer(k.READ_FRAMEBUFFER,Tn.__webglFramebuffer),bt.bindFramebuffer(k.DRAW_FRAMEBUFFER,Ge.__webglFramebuffer);for(let $e=0;$e<kt;$e++)En&&(k.framebufferTextureLayer(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Ot.get(y).__webglTexture,$,rt+$e),k.framebufferTextureLayer(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Ot.get(H).__webglTexture,Ft,yt+$e)),k.blitFramebuffer(P,Q,P+Kt,Q+Dt,j,_t,j+Kt,_t+Dt,k.DEPTH_BUFFER_BIT,k.NEAREST);bt.bindFramebuffer(k.READ_FRAMEBUFFER,null),bt.bindFramebuffer(k.DRAW_FRAMEBUFFER,null)}else if($!==0||y.isRenderTargetTexture||Ot.has(y)){const Ee=Ot.get(y),qe=Ot.get(H);bt.bindFramebuffer(k.READ_FRAMEBUFFER,D),bt.bindFramebuffer(k.DRAW_FRAMEBUFFER,z);for(let Tn=0;Tn<kt;Tn++)En?k.framebufferTextureLayer(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Ee.__webglTexture,$,rt+Tn):k.framebufferTexture2D(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,Ee.__webglTexture,$),Un?k.framebufferTextureLayer(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,qe.__webglTexture,Ft,yt+Tn):k.framebufferTexture2D(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,qe.__webglTexture,Ft),$!==0?k.blitFramebuffer(P,Q,P+Kt,Q+Dt,j,_t,j+Kt,_t+Dt,k.COLOR_BUFFER_BIT,k.NEAREST):Un?k.copyTexSubImage3D(Pt,Ft,j,_t,yt+Tn,P,Q,Kt,Dt):k.copyTexSubImage2D(Pt,Ft,j,_t,P,Q,Kt,Dt);bt.bindFramebuffer(k.READ_FRAMEBUFFER,null),bt.bindFramebuffer(k.DRAW_FRAMEBUFFER,null)}else Un?y.isDataTexture||y.isData3DTexture?k.texSubImage3D(Pt,Ft,j,_t,yt,Kt,Dt,kt,qt,se,Lt.data):H.isCompressedArrayTexture?k.compressedTexSubImage3D(Pt,Ft,j,_t,yt,Kt,Dt,kt,qt,Lt.data):k.texSubImage3D(Pt,Ft,j,_t,yt,Kt,Dt,kt,qt,se,Lt):y.isDataTexture?k.texSubImage2D(k.TEXTURE_2D,Ft,j,_t,Kt,Dt,qt,se,Lt.data):y.isCompressedTexture?k.compressedTexSubImage2D(k.TEXTURE_2D,Ft,j,_t,Lt.width,Lt.height,qt,Lt.data):k.texSubImage2D(k.TEXTURE_2D,Ft,j,_t,Kt,Dt,qt,se,Lt);bt.pixelStorei(k.UNPACK_ROW_LENGTH,Ie),bt.pixelStorei(k.UNPACK_IMAGE_HEIGHT,Se),bt.pixelStorei(k.UNPACK_SKIP_PIXELS,sn),bt.pixelStorei(k.UNPACK_SKIP_ROWS,Oe),bt.pixelStorei(k.UNPACK_SKIP_IMAGES,Nn),Ft===0&&H.generateMipmaps===!0&&H.mipmapsAutoUpdate===!0&&k.generateMipmap(Pt),bt.unbindTexture()},this.initRenderTarget=function(y){Ot.get(y).__webglFramebuffer===void 0&&ne.setupRenderTarget(y)},this.initTexture=function(y){y.isCubeTexture?ne.setTextureCube(y,0):y.isData3DTexture?ne.setTexture3D(y,0):y.isDataArrayTexture||y.isCompressedArrayTexture?ne.setTexture2DArray(y,0):ne.setTexture2D(y,0),bt.unbindTexture()},this.resetState=function(){K=0,q=0,pt=null,bt.reset(),it.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Ln}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorSpace=be._getDrawingBufferColorSpace(t),e.unpackColorSpace=be._getUnpackColorSpace()}}const ug="/assets/joker-harley-archive-CPldbiLB.jpg";function In(i){return()=>{i=i+1831565813|0;let t=Math.imul(i^i>>>15,1|i);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}function Xe(i,t=i,e=1){const n=document.createElement("canvas");n.width=Math.max(1,Math.round(i*e)),n.height=Math.max(1,Math.round(t*e));const s=n.getContext("2d");return e!==1&&s.scale(e,e),{canvas:n,ctx:s}}function ln(i,t,e=[1,1],n=!1){const s=new Qe(i);return t&&(s.colorSpace=Te),s.wrapS=s.wrapT=ii,s.repeat.set(...e),s.anisotropy=n?1:4,s}function zl(i,t="#7f8a7c",e=!1){const r=Xe(512,512,e?.5:1),o=e?null:Xe(512),a=e?null:Xe(512),l=In(i);r.ctx.fillStyle=t,r.ctx.fillRect(0,0,512,512),o&&(o.ctx.fillStyle="#b0b0b0",o.ctx.fillRect(0,0,512,512)),a&&(a.ctx.fillStyle="#e0e0e0",a.ctx.fillRect(0,0,512,512));const c=e?320:900;for(let h=0;h<c;h++){const f=l()*512,d=l()*512,g=4+l()*22;r.ctx.fillStyle=`rgba(${l()<.5?"30,36,30":"190,196,170"}, ${.03+l()*.05})`,r.ctx.beginPath(),r.ctx.arc(f,d,g,0,Math.PI*2),r.ctx.fill()}const u=e?40:70;for(let h=0;h<u;h++){const f=l()*512,d=l()*512,g=3+l()*11,M=2+l()*8,m=new Path2D;m.moveTo(f,d);for(let p=1;p<9;p++){const x=p/9*Math.PI*2;m.lineTo(f+Math.cos(x)*g*(.55+l()*.5),d+Math.sin(x)*M*(.55+l()*.5))}m.closePath(),r.ctx.fillStyle=`rgba(${44+l()*20}, ${42+l()*14}, ${34+l()*10}, .55)`,r.ctx.fill(m),r.ctx.strokeStyle="#c9cbb855",r.ctx.lineWidth=1,r.ctx.stroke(m),o&&(o.ctx.fillStyle="#505050",o.ctx.fill(m)),a&&(a.ctx.fillStyle="#f4f4f4",a.ctx.fill(m))}for(let h=0;h<14;h++){const f=l()*512,d=6+l()*26,g=512*(.25+l()*.7),M=r.ctx.createLinearGradient(0,0,0,g);if(M.addColorStop(0,`rgba(28, 34, 22, ${.08+l()*.14})`),M.addColorStop(1,"rgba(28, 34, 22, 0)"),r.ctx.fillStyle=M,r.ctx.fillRect(f,0,d,g),a){const m=a.ctx.createLinearGradient(0,0,0,g);m.addColorStop(0,"rgba(70, 70, 70, .8)"),m.addColorStop(1,"rgba(70, 70, 70, 0)"),a.ctx.fillStyle=m,a.ctx.fillRect(f,0,d,g)}}r.ctx.strokeStyle="#1c1f1a99",o&&(o.ctx.strokeStyle="#383838");for(let h=0;h<9;h++){let f=l()*512,d=l()*512;const g=1+l()*1.5;r.ctx.lineWidth=g,o&&(o.ctx.lineWidth=g),r.ctx.beginPath(),r.ctx.moveTo(f,d),o&&(o.ctx.beginPath(),o.ctx.moveTo(f,d));for(let M=0;M<7;M++)f+=(l()-.5)*40,d+=l()*34,r.ctx.lineTo(f,d),o&&o.ctx.lineTo(f,d);r.ctx.stroke(),o&&o.ctx.stroke()}return{map:ln(r.canvas,!0,[1,1],e),bump:o?ln(o.canvas,!1,[1,1],e):void 0,rough:a?ln(a.canvas,!1,[1,1],e):void 0}}function Gl(i,t="#8d9384",e="#1d2420",n=!1){const l=Xe(512,512,n?.5:1),c=n?null:Xe(512),u=n?null:Xe(512),h=In(i);for(let f=0;f<8;f++)for(let d=0;d<8;d++){const g=d*64,M=f*64,m=(f+d)%2?e:t;if(l.ctx.fillStyle=m,l.ctx.fillRect(g,M,64,64),l.ctx.fillStyle=`rgba(0,0,0,${h()*.18})`,l.ctx.fillRect(g,M,64,64),c&&(c.ctx.fillStyle=`rgb(${170+h()*30},${170+h()*30},${170+h()*30})`,c.ctx.fillRect(g+2,M+2,60,60)),u){const p=Math.round(120+h()*40);u.ctx.fillStyle=`rgb(${p},${p},${p})`,u.ctx.fillRect(g,M,64,64)}h()<.12&&(l.ctx.strokeStyle="#0b0d0c",l.ctx.lineWidth=1.5,l.ctx.beginPath(),l.ctx.moveTo(g+h()*64,M),l.ctx.lineTo(g+h()*64,M+64),l.ctx.stroke())}l.ctx.strokeStyle="#0e110f",l.ctx.lineWidth=3;for(let f=0;f<=8;f++)l.ctx.beginPath(),l.ctx.moveTo(f*64,0),l.ctx.lineTo(f*64,512),l.ctx.stroke(),l.ctx.beginPath(),l.ctx.moveTo(0,f*64),l.ctx.lineTo(512,f*64),l.ctx.stroke();for(let f=0;f<5;f++){const d=h()*512,g=h()*512,M=24+h()*60;if(u){const p=u.ctx.createRadialGradient(d,g,0,d,g,M);p.addColorStop(0,"rgba(14,14,14,1)"),p.addColorStop(.75,"rgba(14,14,14,.85)"),p.addColorStop(1,"rgba(14,14,14,0)"),u.ctx.fillStyle=p,u.ctx.beginPath(),u.ctx.ellipse(d,g,M*1.3,M,h()*3,0,Math.PI*2),u.ctx.fill()}const m=l.ctx.createRadialGradient(d,g,0,d,g,M);m.addColorStop(0,"rgba(10,18,16,.45)"),m.addColorStop(1,"rgba(10,18,16,0)"),l.ctx.fillStyle=m,l.ctx.beginPath(),l.ctx.ellipse(d,g,M*1.3,M,0,0,Math.PI*2),l.ctx.fill()}return{map:ln(l.canvas,!0,[1,1],n),bump:c?ln(c.canvas,!1,[1,1],n):void 0,rough:u?ln(u.canvas,!1,[1,1],n):void 0}}function hg(i,t=!1){const s=Xe(256,256,t?.5:1),r=t?null:Xe(256),o=t?null:Xe(256),a=In(i);s.ctx.fillStyle="#1b1f1d",s.ctx.fillRect(0,0,256,256),r&&(r.ctx.fillStyle="#808080",r.ctx.fillRect(0,0,256,256)),o&&(o.ctx.fillStyle="#6a6a6a",o.ctx.fillRect(0,0,256,256));const l=t?120:260;for(let c=0;c<l;c++){const u=a()*256,h=a()*256,f=1+a()*a()*18;s.ctx.fillStyle=`rgba(${110+a()*50}, ${44+a()*22}, ${18+a()*10}, ${.25+a()*.5})`,s.ctx.beginPath(),s.ctx.arc(u,h,f,0,Math.PI*2),s.ctx.fill(),r&&(r.ctx.fillStyle=`rgba(200,200,200,${.3+a()*.4})`,r.ctx.beginPath(),r.ctx.arc(u,h,f*.8,0,Math.PI*2),r.ctx.fill()),o&&(o.ctx.fillStyle="rgba(245,245,245,.8)",o.ctx.beginPath(),o.ctx.arc(u,h,f,0,Math.PI*2),o.ctx.fill())}return{map:ln(s.canvas,!0,[1,1],t),bump:r?ln(r.canvas,!1,[1,1],t):void 0,rough:o?ln(o.canvas,!1,[1,1],t):void 0}}function fg(i,t=!1){const{canvas:e,ctx:n}=Xe(512,256,t?.5:1),s=In(i);n.fillStyle="#3a1d14",n.fillRect(0,0,512,256);for(let r=0;r<(t?80:160);r++){const o=s()*256;n.strokeStyle=`rgba(${s()<.5?"18,8,5":"92,48,30"}, ${.15+s()*.3})`,n.lineWidth=.6+s()*2.2,n.beginPath(),n.moveTo(0,o);for(let a=0;a<=512;a+=32)n.lineTo(a,o+Math.sin(a/70+r)*3+(s()-.5)*1.5);n.stroke()}return ln(e,!0,[1,1],t)}function dg(i,t=!1){const{canvas:e,ctx:n}=Xe(512,512,t?.5:1),s=In(i);n.fillStyle="#170d09",n.fillRect(0,0,512,512);const r=4,o=512/r,a=["#5b1f1a","#2d3b2a","#3c2f1e","#1f2b36","#6b5a3a","#4a1730","#2b2620","#7a6d4e"];for(let l=0;l<r;l++){let c=4;const u=(l+1)*o-10;for(;c<508;){const h=9+s()*16,f=o*(.62+s()*.3);if(s()<.06){c+=h;continue}const d=s()<.07?(s()-.5)*.25:0;n.save(),n.translate(c,u),n.rotate(d),n.fillStyle=a[Math.floor(s()*a.length)],n.fillRect(0,-f,h,f),n.fillStyle="rgba(0,0,0,.35)",n.fillRect(h-2,-f,2,f),n.fillStyle="rgba(214,186,120,.6)",n.fillRect(2,-f+10,h-4,2),n.fillRect(2,-f*.3,h-4,2),n.restore(),c+=h+.5}n.fillStyle="#2a160e",n.fillRect(0,u,512,10)}return ln(e,!0,[1,1],t)}function pg(i,t=!1){const{canvas:e,ctx:n}=Xe(256,512,t?.5:1),s=In(i);n.fillStyle="#2c3530",n.fillRect(0,0,256,512);const r=8,o=2,a=256/o,l=512/r;for(let c=0;c<r;c++)for(let u=0;u<o;u++){const h=u*a,f=c*l;n.fillStyle=`rgb(${52+s()*14}, ${62+s()*12}, ${56+s()*10})`,n.fillRect(h+5,f+5,a-10,l-10),n.strokeStyle="#11161399",n.lineWidth=3,n.strokeRect(h+5,f+5,a-10,l-10),n.fillStyle="#b08f57",n.fillRect(h+a/2-18,f+14,36,14),n.fillStyle="#e8dcb8",n.fillRect(h+a/2-15,f+16,30,10),n.fillStyle="#8d7448",n.fillRect(h+a/2-14,f+l-22,28,6),s()<.3&&(n.fillStyle="rgba(120,52,22,.5)",n.fillRect(h+5+s()*60,f+5,10+s()*30,l-10))}return ln(e,!0,[1,1],t)}function mg(i,t=!1){const{canvas:e,ctx:n}=Xe(512,384,t?.5:1),s=In(i);n.fillStyle="#4a1418",n.fillRect(0,0,512,384),n.strokeStyle="#b18c4f",n.lineWidth=10,n.strokeRect(18,18,476,348),n.strokeStyle="#1e2a35",n.lineWidth=22,n.strokeRect(44,44,424,296),n.fillStyle="#6a2a22",n.beginPath(),n.ellipse(256,192,150,96,0,0,Math.PI*2),n.fill(),n.strokeStyle="#c9a96a",n.lineWidth=4;for(let r=0;r<12;r++)n.beginPath(),n.ellipse(256,192,150-r*11,96-r*7,0,0,Math.PI*2),n.globalAlpha=.25,n.stroke();n.globalAlpha=1;for(let r=0;r<(t?450:1800);r++)n.fillStyle=`rgba(0,0,0,${s()*.18})`,n.fillRect(s()*512,s()*384,2+s()*6,1+s()*3);return ln(e,!0,[1,1],t)}function gg(i=!1){const{canvas:t,ctx:e}=Xe(1024,1024,i?.5:1),n=512;e.fillStyle="#1b211d",e.fillRect(0,0,1024,1024);for(let r=0;r<9;r++)e.strokeStyle=r%2?"#4c4a3c":"#7b7257",e.lineWidth=r%3===0?10:4,e.beginPath(),e.arc(n,n,500-r*52,0,Math.PI*2),e.stroke();for(let r=0;r<32;r++){const o=r/32*Math.PI*2;e.strokeStyle="#3a3b30",e.lineWidth=3,e.beginPath(),e.moveTo(n+Math.cos(o)*140,n+Math.sin(o)*140),e.lineTo(n+Math.cos(o)*500,n+Math.sin(o)*500),e.stroke()}e.fillStyle="#9a8a5c";for(let r=0;r<8;r++){const o=r/8*Math.PI*2,a=r%2?150:260;e.beginPath(),e.moveTo(n,n),e.lineTo(n+Math.cos(o-.12)*60,n+Math.sin(o-.12)*60),e.lineTo(n+Math.cos(o)*a,n+Math.sin(o)*a),e.lineTo(n+Math.cos(o+.12)*60,n+Math.sin(o+.12)*60),e.closePath(),e.fill()}const s=In(77);for(let r=0;r<(i?750:3e3);r++)e.fillStyle=`rgba(0,0,0,${s()*.2})`,e.fillRect(s()*1024,s()*1024,3,3);return ln(t,!0,[1,1],i)}function _g(i,t,e=!1,n=512,s=320){const{canvas:r,ctx:o}=Xe(n,s,e?.75:1),a=()=>{o.fillStyle="#efe7d3",o.fillRect(0,0,n,s),o.strokeStyle="#8a6a36",o.lineWidth=8,o.strokeRect(4,4,n-8,s-8),o.strokeStyle="#b89a62",o.lineWidth=2,o.strokeRect(18,18,n-36,s-36)};a(),o.fillStyle="#2a2116",o.textAlign="center",o.textBaseline="middle",o.font=`700 ${s*.14}px Cinzel, Georgia, serif`,o.fillText(i.toUpperCase(),n/2,s/2,n*.8);const l=new Qe(r);l.colorSpace=Te,l.anisotropy=e?1:4;const c=new Image;return c.decoding="async",c.onload=()=>{const u=n*.78,h=s*.66,f=(c.naturalWidth||u)/(c.naturalHeight||h),d=Math.min(u,h*f),g=d/f;a(),o.drawImage(c,(n-d)/2,(s-g)/2,d,g),l.needsUpdate=!0},c.src=t,l}function Hl(i,t,e=!1,n=1024,s=256){const{canvas:r,ctx:o}=Xe(n,s,e?.5:1);if(t==="plaque"){const l=o.createLinearGradient(0,0,0,s);l.addColorStop(0,"#c6a56a"),l.addColorStop(1,"#7a5d31"),o.fillStyle=l,o.fillRect(0,0,n,s),o.strokeStyle="#3b2a12",o.lineWidth=10,o.strokeRect(14,14,n-28,s-28),o.fillStyle="#24180a",o.font=`700 ${s*.42}px Cinzel, Georgia, serif`}else o.fillStyle="rgba(0,0,0,0)",o.fillRect(0,0,n,s),o.fillStyle="#d9c34a",o.font=`${s*.55}px Anton, Impact, sans-serif`;if(o.textAlign="center",o.textBaseline="middle",o.fillText(i,n/2,s/2+4,n*.9),t==="stencil"){o.globalCompositeOperation="destination-out";const l=In(i.length*31);for(let c=0;c<40;c++)o.fillRect(l()*n,l()*s,4+l()*10,2+l()*6);o.globalCompositeOperation="source-over"}const a=new Qe(r);return a.colorSpace=Te,a.anisotropy=e?1:4,a}function xg(i,t=!1){const{canvas:e,ctx:n}=Xe(512,256,t?.5:1),s=In(i);n.strokeStyle="rgba(220, 220, 200, .55)",n.lineCap="round";let r=20,o=30;for(let a=0;a<22;a++){for(let l=0;l<4;l++)n.lineWidth=2+s()*1.5,n.beginPath(),n.moveTo(r+l*9,o+s()*4),n.lineTo(r+l*9+(s()-.5)*4,o+42),n.stroke();n.beginPath(),n.moveTo(r-4,o+34),n.lineTo(r+34,o+8),n.stroke(),r+=58,r>470&&(r=20+s()*20,o+=66)}return ln(e,!0,[1,1],t)}function vg(){const{canvas:i,ctx:t}=Xe(64,256),e=t.createLinearGradient(0,0,0,256);return e.addColorStop(0,"rgba(255,255,255,.9)"),e.addColorStop(.5,"rgba(255,255,255,.35)"),e.addColorStop(1,"rgba(255,255,255,0)"),t.fillStyle=e,t.fillRect(0,0,64,256),new Qe(i)}function Mg(){const{canvas:i,ctx:t}=Xe(128,256),e=new Path2D;e.moveTo(64,6),e.bezierCurveTo(98,80,124,150,110,200),e.bezierCurveTo(98,244,30,244,18,200),e.bezierCurveTo(4,150,30,80,64,6);const n=t.createRadialGradient(64,190,6,64,170,120);n.addColorStop(0,"rgba(255,246,214,1)"),n.addColorStop(.35,"rgba(255,176,64,.95)"),n.addColorStop(.75,"rgba(214,72,18,.6)"),n.addColorStop(1,"rgba(120,20,0,0)"),t.fillStyle=n,t.fill(e);const s=new Qe(i);return s.colorSpace=Te,s}function Sg(i=!1){const{canvas:t,ctx:e}=Xe(256,512,i?.5:1),n=e.createLinearGradient(0,0,0,512);n.addColorStop(0,"#c7dde0"),n.addColorStop(1,"#6f8f96"),e.fillStyle=n,e.beginPath(),e.moveTo(0,512),e.lineTo(0,150),e.quadraticCurveTo(0,0,128,0),e.quadraticCurveTo(256,0,256,150),e.lineTo(256,512),e.closePath(),e.fill(),e.strokeStyle="#141a19",e.lineWidth=8,e.stroke();for(const s of[85,171])e.beginPath(),e.moveTo(s,60),e.lineTo(s,512),e.stroke();for(let s=180;s<512;s+=82)e.beginPath(),e.moveTo(0,s),e.lineTo(256,s),e.stroke();e.lineWidth=4;for(let s=180;s<512;s+=41)for(let r=0;r<256;r+=43)e.beginPath(),e.moveTo(r,s),e.lineTo(r+43,s+41),e.stroke();return ln(t,!0,[1,1],i)}const ae=(i,t,e)=>new O(i,t,e),cr={cells:{path:[ae(0,4,hn),ae(-6,4,hn),ae(-10,3.9,hn),ae(-12.8,3.8,hn)],look:ae(-30,3.1,hn)},archive:{path:[ae(0,4,Ye),ae(-6,4,Ye),ae(-11,4,Ye),ae(-15.6,4.3,Ye),ae(-17.2,4.6,Ye)],look:ae(-35,3.2,Ye)},office:{path:[ae(0,4,hn),ae(6,4,hn),ae(11,4,hn),ae(16.6,4.2,hn),ae(18.2,4.6,-35.6)],look:ae(27.5,1.6,-43.5)},rotunda:{path:[ae(0,4,Ye),ae(6,4,Ye),ae(12,3.9,Ye),ae(17.4,3.9,Ye),ae(21.5,3.9,Ye),ae(28.2,3.9,Ye)],look:ae(37.6,3.1,Ye+3.5)}},yg={viewportsPerTurn:2.5},Eg={cells:[{position:[-14.5,6.4,-41],color:13625552,intensity:16,distance:15,mode:"buzz"},{position:[-24.5,6.4,-41],color:12181700,intensity:14,distance:14,mode:"buzz"},{position:[-22.4,6.2,-45.6],color:14676735,intensity:8,distance:7,mode:"steady"}],archive:[{position:[-25,5.4,-89],color:14280628,intensity:22,distance:18,mode:"steady"},{position:[-25,7,-97.5],color:10139862,intensity:14,distance:16,mode:"steady"},{position:[-32,6,-82],color:13622448,intensity:8,distance:10,mode:"buzz"}],office:[{position:[29.6,1.6,-41],color:16747066,intensity:22,distance:14,mode:"fire"},{position:[23.2,2.6,-40.2],color:16762743,intensity:10,distance:9,mode:"steady"},{position:[22,7.2,-41],color:16757866,intensity:14,distance:16,mode:"fire"}],rotunda:[{position:[28.2,4.2,-89],color:16767136,intensity:18,distance:14,mode:"steady"},{position:[28.2,13,-89],color:11126492,intensity:22,distance:22,mode:"steady"},{position:[22,6.4,-89],color:16758123,intensity:8,distance:10,mode:"fire"}]};function Tg(i){const{scene:t,mobile:e,geometries:n,materials:s,box:r,cylinder:o,mats:a}=i,l=[],c=I=>(l.push(I),I),u=I=>(s.push(I),I),h=In(4049),f=[],d=zl(11,"#7f8a7c",e),g=zl(23,"#5f6e62",e),M=Gl(5,"#8d9384","#1d2420",e),m=Gl(9,"#5f665a","#151a17",e),p=hg(3,e);[d,g,M,m,p].forEach(I=>{c(I.map),I.bump&&c(I.bump),I.rough&&c(I.rough)});const x=(I,b={})=>u(new le({map:I.map,...I.bump?{bumpMap:I.bump,bumpScale:.06}:{},...I.rough?{roughnessMap:I.rough,roughness:1}:{roughness:.88},metalness:.02,...b})),E=x(d),v=x(g),L=x(M,{metalness:.12,...M.bump?{bumpScale:.04}:{}}),A=x(m,{metalness:.12,...m.bump?{bumpScale:.04}:{}}),_=x(p,{metalness:.7,...p.bump?{bumpScale:.02}:{}}),T=c(fg(8,e)),F=u(new le({map:T,roughness:.48,metalness:.05})),N=c(dg(13,e)),B=u(new le({map:N,roughness:.82})),G=c(pg(21,e)),V=u(new le({map:G,roughness:.55,metalness:.45})),D=u(new le({color:2568235,roughness:.6,metalness:.5})),z=u(new le({color:1580314,roughness:.95})),K=u(new le({map:d.map,color:9146246,...d.bump?{bumpMap:d.bump,bumpScale:.05}:{},roughness:.95})),q=u(new le({color:7301720,roughness:.98})),pt=u(new le({color:13022604,roughness:.9,side:we})),et=u(new le({color:11901482,roughness:.7,emissive:2761221,emissiveIntensity:.4})),ut=u(new le({color:13625552,emissive:12576456,emissiveIntensity:1.6,roughness:.3})),dt=u(new le({color:16767392,emissive:16755021,emissiveIntensity:1.4,roughness:.4})),zt=c(Mg()),$t=u(new Ue({map:zt,transparent:!0,opacity:.9,blending:xr,depthWrite:!1,side:we,toneMapped:!1})),ot=c(Sg(e)),At=u(new Ue({map:ot,toneMapped:!1})),Bt=c(vg()),mt=(I,b)=>u(new Ue({map:Bt,color:I,transparent:!0,opacity:b,blending:xr,depthWrite:!1,side:we,toneMapped:!1,fog:!1})),gt=mt(10470360,e?.1:.14),Gt=mt(12576456,e?.07:.1),Nt=I=>(n.push(I),I),Wt=(I,b,w,X=3)=>{const R=Nt(new Fe(I,b)),W=R.attributes.uv;for(let st=0;st<W.count;st++)W.setXY(st,W.getX(st)*I/X,W.getY(st)*b/X);const U=new Qt(R,w);return U.receiveShadow=!e,t.add(U),U},Xt=(I,b,w,X,R,W,U,st=[])=>{const ct=Math.min(w,X),it=Math.max(w,X),wt=(Y,ht,Ct,vt)=>{if(ht-Y<.001||vt-Ct<.001)return;const ie=Wt(ht-Y,vt-Ct,U),xe=(Y+ht)/2,ye=(Ct+vt)/2;I==="x"?(ie.position.set(b,ye,xe),ie.rotation.y=R*Math.PI/2):(ie.position.set(xe,ye,b),ie.rotation.y=R===1?0:Math.PI)};let Zt=ct;for(const Y of[...st].sort((ht,Ct)=>ht.center-Ct.center)){const ht=Y.center-Y.width/2,Ct=Y.center+Y.width/2;wt(Zt,ht,0,W),wt(ht,Ct,Y.height,W),Zt=Ct}wt(Zt,it,0,W)},lt=(I,b,w,X,R,W=3,U=.125)=>{const st=Wt(Math.abs(b-I),Math.abs(X-w),R,W);return st.rotation.x=-Math.PI/2,st.position.set((I+b)/2,U,(w+X)/2),st},at=(I,b,w,X,R,W)=>{const U=Wt(Math.abs(b-I),Math.abs(X-w),W,4);return U.rotation.x=Math.PI/2,U.position.set((I+b)/2,R,(w+X)/2),U},Mt=(I,b,w,X,R,W,U=[],st=1.15)=>{const ct=Math.min(w,X),it=Math.max(w,X),wt=[];let Zt=ct;for(const Y of[...U].sort((ht,Ct)=>ht.center-Ct.center))wt.push([Zt,Y.center-Y.width/2]),Zt=Y.center+Y.width/2;wt.push([Zt,it]);for(const[Y,ht]of wt){if(ht-Y<.05)continue;const Ct=(Y+ht)/2,vt=ht-Y,ie=b+R*.06;for(const[xe,ye,Ve]of[[.27,.3,.12],[st,.09,.1]])I==="x"?r(ie,xe,Ct,Ve,ye,vt,W):r(Ct,xe,ie,vt,ye,Ve,W)}},St=(I,b,w,X,R,W,U=a.stone,st=.5)=>{const ct=b+W*.12,it=(ht,Ct,vt)=>ae(ct+vt*W,Ct,ht);for(const ht of[-1,1]){const Ct=it(w+ht*(X/2+.17),R/2,0);r(Ct.x,Ct.y,Ct.z,st,R,.34,U)}const wt=new Ai([it(w-X/2-.17,R,.05),it(w-X*.3,R+X*.2,.05),it(w,R+X*.34,.05),it(w+X*.3,R+X*.2,.05),it(w+X/2+.17,R,.05)]);t.add(new Qt(Nt(new gi(wt,24,.13,6,!1)),U));const Zt=it(w,R+.08,0);r(Zt.x,Zt.y,Zt.z,.44,.18,X+.7,U);const Y=it(w,R+X*.34,.1);r(Y.x,Y.y,Y.z,.34,.5,.34,U)},Ut=(I,b,w,X=2.6)=>{const R=c(Hl(I,"plaque",e)),W=u(new le({map:R,roughness:.4,metalness:.6,emissive:2759688,emissiveIntensity:.5})),U=new Qt(Nt(new Fe(X,X/4)),W);U.position.copy(b),U.rotation.y=w,t.add(U)},Tt=(I,b,w,X)=>{const R=c(Hl(I,"stencil",e)),W=u(new Ue({map:R,transparent:!0,depthWrite:!1,opacity:.8,side:we})),U=new Qt(Nt(new Fe(X,X/4)),W);U.position.copy(b),U.rotation.copy(w),U.renderOrder=2,t.add(U)},te=(I,b,w,X,R,W=24)=>{const U=I.clone().sub(b),st=U.length(),ct=new Qt(Nt(new Rn(w,X,st,W,1,!0)),R);ct.position.copy(I).add(b).multiplyScalar(.5),ct.quaternion.setFromUnitVectors(ae(0,1,0),U.normalize()),ct.renderOrder=4,t.add(ct)},Ht=I=>{for(const[b,w,X,R]of I){const W=new Qt(Nt(new Fe(X,X*.75)),i.stainMaterial);W.rotation.set(-Math.PI/2,0,R),W.position.set(b,.14,w),W.renderOrder=2,t.add(W)}},Rt=(I,b,w,X,R,W)=>{const U=Math.abs(w-b),st=(b+w)/2;o(st,X,R,W,U,_).rotation.set(0,0,Math.PI/2);for(let it=Math.min(b,w)+1.5;it<Math.max(b,w);it+=3){const wt=ae(it,X,R);r(wt.x,wt.y+W+.08,wt.z,.1,.22,.28,a.iron)}},de=[],he=(I,b,w,X=.1)=>de.push(new Le().compose(ae(I,X+w/2,b),new kn,ae(1,w,1))),k=[],Me=(I,b,w,X,R)=>{for(let W=0;W<R;W++){const U=h(),st=.35+h()*.7;k.push(new Le().compose(ae(I+(w-I)*U+(h()-.5)*.5,.16*st,b+(X-b)*U+(h()-.5)*.5),new kn().setFromEuler(new yn(h()*3,h()*3,h()*3)),ae(st,st*(.5+h()*.5),st)))}},re=[],_e=(I,b,w,X,R=0)=>re.push(new Le().compose(ae(I,b,w),new kn().setFromEuler(new yn(R,X,0)),ae(1,1,1))),bt=[],Ce=(I,b,w,X,R)=>{const W={geometry:Nt(new si(I,b,w)),side:X,front:R,matrices:[]};return bt.push(W),(U,st,ct,it)=>W.matrices.push(new Le().compose(ae(U,st,ct),new kn().setFromAxisAngle(ae(0,1,0),it),ae(1,1,1)))},Ot=[[-1,hn,"CELL BLOCK W"],[-1,Ye,"RECORDS"],[1,hn,"SUPERINTENDENT"],[1,Ye,"SPONSORS"]];for(const[I,b,w]of Ot)St("x",I*8.6,b,je.width,je.height,I===-1?1:-1,a.corridorTrim,.9),Xt("x",I*8.94,b-2.4,b+2.4,I===-1?-1:1,9.2,E,[{center:b,width:je.width,height:je.height}]),Ut(w,ae(I*8.38,8.75,b),I===-1?Math.PI/2:-Math.PI/2,2.4);{const I=hn,b=7,w=I-2.4,X=I+2.4,R=w-4.4,W=X+4.4,U=-31,st=-8.94,ct=[-10.4,-15.2,-20,-24.8,-29.6];lt(U,st,R,W,A,2.4),at(U,st,R,W,b,z),Xt("z",R,U,st,1,b,E),Xt("z",W,U,st,-1,b,E),Xt("x",U,R,W,1,b,v),Xt("x",st,R,w,-1,b,E),Xt("x",st,X,W,-1,b,E),Mt("x",U,w,X,1,a.corridorTrim);for(const it of[w-2.2,X+2.2])r((st+ct[0])/2,b/2,it,Math.abs(ct[0]-st),b,4.4,K),r((U+ct[4])/2,b/2,it,Math.abs(U-ct[4]),b,4.4,K);for(const[it,[wt,Zt]]of[[w,R],[X,W]].entries()){const Y=wt===w?1:-1;for(let ht=0;ht<4;ht++){const Ct=ct[ht],vt=ct[ht+1],ie=(Ct+vt)/2,xe=Math.abs(wt-Zt),ye=(wt+Zt)/2;r(vt,b/2,ye,.3,b,xe,K),ht===0&&r(Ct,b/2,ye,.3,b,xe,K);const Ve=(it+ht)%3===1?1.05:0;for(let nt=Ct-.25;nt>vt+.2;nt-=.3){const Yt=nt>Ct-1.6;he(Yt?nt-Ve:nt,wt+(Yt?-Y*.12:0),6.55)}for(const nt of[.55,3.3,6.5])r(ie,nt,wt,Math.abs(vt-Ct)-.3,.1,.12,_);r(Ct-.85-Ve,3.3,wt-Y*.12,1.35,.14,.14,_),r(Ct-1.45-Ve,3.3,wt-Y*.05,.22,.34,.2,_),r(Ct-1.45-Ve,3.08,wt+Y*.03,.12,.14,.06,a.brass);const fn=Zt+Y*.55;r(ie,.78,fn,2.6,.1,1,_),r(ie,.88,fn,2.45,.12,.9,q);for(const nt of[-1.2,1.2])r(ie+nt,.42,fn+Y*.4,.08,.7,.08,_);for(const nt of[-1.2,0,1.2])r(ie+nt,.78,Zt+Y*.04,.16,.16,.06,a.iron);if((ht+it)%2===0){const nt=new Qt(Nt(new Fe(2,1)),u(new Ue({map:c(xg(ht*7+it,e)),transparent:!0,depthWrite:!1})));nt.position.set(vt+.17,2.6,ye),nt.rotation.y=Math.PI/2,t.add(nt)}const xn=ht===2&&it===0||ht===0&&it===1;r(ie,b-.2,ye,.7,.14,.36,xn?a.deadLamp:ut);for(const nt of[-.36,0,.36])r(ie+nt,b-.3,ye,.03,.3,.42,a.iron);!xn&&ht%2===1&&te(ae(ie,b-.3,ye),ae(ie,.15,ye),.35,1.7,Gt)}}for(const it of[w+.5,X-.5])r((ct[0]+ct[4])/2,.14,it,Math.abs(ct[4]-ct[0]),.02,.14,et);Tt("STAY BEHIND THE LINE",ae(-20,.16,I),new yn(-Math.PI/2,0,Math.PI/2),5.2),Tt("BLOCK W  ·  NO CONTACT",ae(-30.95,5.9,I),new yn(0,Math.PI/2,0),4.2);for(const it of[-14.5,-24.5])r(it,b-.12,I,2.4,.12,.3,ut),r(it,b-.05,I,2.6,.06,.44,a.iron);Rt("x",-30.8,-9.2,b-.5,w+.35,.1),Rt("x",-30.8,-9.2,b-.82,w+.35,.06),i.mountMural("joker",U+.06,3.4,I,4.4,3.3,Math.PI/2),i.droppedMask(0,-21.5,I+.8,.5,1.5,1.7),Ht([[-13,I-.6,2.6,.3],[-26,I+.4,3.1,-.5]]),Me(-29.5,w+.7,-11,w+.7,16),Me(-29.5,X-.7,-11,X-.7,14)}{const I=Ye,b={x0:-14,x1:-8.94,z0:I-2.2,z1:I+2.2,h:6.8};lt(b.x0,b.x1,b.z0,b.z1,L,2.2),at(b.x0,b.x1,b.z0,b.z1,b.h,z),Xt("z",b.z0,b.x0,b.x1,1,b.h,v),Xt("z",b.z1,b.x0,b.x1,-1,b.h,v),Mt("z",b.z0,b.x0,b.x1,1,a.corridorTrim),Mt("z",b.z1,b.x0,b.x1,-1,a.corridorTrim),Rt("x",b.x0,b.x1,6.2,b.z0+.3,.12),Rt("x",b.x0,b.x1,5.85,b.z0+.3,.07),r(-11.4,4.6,b.z1-.03,1.2,.8,.06,a.iron);for(let U=0;U<6;U++)r(-11.4,4.3+U*.12,b.z1-.07,1.1,.03,.04,_);const w={x0:-36,x1:-14,z0:-100,z1:-78,h:10},X=[{center:I,width:je.width,height:je.height}];lt(w.x0,w.x1,w.z0,w.z1,A,2.8),at(w.x0,w.x1,w.z0,w.z1,w.h,z),Xt("x",w.x1,w.z0,w.z1,-1,w.h,E,X),Xt("x",w.x0,w.z0,w.z1,1,w.h,E),Xt("z",w.z0,w.x0,w.x1,1,w.h,E,[{center:-25,width:3.4,height:w.h}]),Xt("z",w.z1,w.x0,w.x1,-1,w.h,E),Mt("x",w.x1,w.z0,w.z1,-1,a.corridorTrim,X),Mt("x",w.x0,w.z0,w.z1,1,a.corridorTrim),Mt("z",w.z1,w.x0,w.x1,-1,a.corridorTrim),St("x",w.x1,I,je.width,je.height,-1,a.corridorTrim),Ut("RECORDS",ae(w.x1-.1,9.05,I),-Math.PI/2,2.4);for(let U=w.x0+2.75;U<w.x1;U+=5.5)r(U,w.h-.25,(w.z0+w.z1)/2,.45,.5,w.z1-w.z0,a.corridorTrim);Wt(3.4,6.8,At,3.4).position.set(-25,5.6,w.z0-.2);for(const U of[-1,1])r(-25+U*1.85,5.6,w.z0-.1,.3,7,.6,a.stone);r(-25,2.1,w.z0+.1,4,.25,.8,a.stone),Xt("z",w.z0,-26.7,-23.3,1,2.2,E),Wt(3.4,1,E).position.set(-25,9.5,w.z0),te(ae(-25,6,w.z0+.2),ae(-25,.2,-90.5),1.9,3.2,gt,4);const W=Ce(1.3,4.6,.9,D,V);for(const U of[-80.9,-84.2,-93.8,-97.1])for(const[st,ct]of[[-34.4,-27.2],[-22.8,-16]])for(let it=st+.65;it<ct;it+=1.32)W(it,2.42,U,0);r(-25,1.55,I,6.4,.14,1.7,F);for(const U of[-2.9,2.9])for(const st of[-.7,.7])r(-25+U,.8,I+st,.14,1.45,.14,F);for(let U=0;U<16;U++)_e(-27.8+h()*5.6,1.64+U%3*.022,I+(h()-.5)*1.3,h()*3);for(let U=0;U<14;U++)_e(-30+h()*11,.14,I+(h()-.5)*3.4,h()*3);for(const[U,st]of[[-26.6,I-1.25],[-23.4,I+1.25]]){o(U,8.1,st,.02,3.8,a.iron);const ct=new Qt(Nt(new ts(.55,.4,16,1,!0)),u(new le({color:2050604,roughness:.5,metalness:.3,side:we})));ct.position.set(U,6.1,st),t.add(ct),r(U,5.92,st,.18,.18,.18,dt),te(ae(U,5.9,st),ae(U,1.6,st),.45,1.3,Gt)}i.mountMural("drip",w.x0+.06,5,I,3.6,4.4,Math.PI/2),Ht([[-19,-82.5,2.4,.2],[-31,-88,3,1.1]]),Me(-35.4,-79,-35.4,-99,12)}{const I=hn,b={x0:8.94,x1:15,z0:I-2.2,z1:I+2.2,h:6.8};lt(b.x0,b.x1,b.z0,b.z1,L,2.2),at(b.x0,b.x1,b.z0,b.z1,b.h,z);for(const[Y,ht]of[[b.z0,1],[b.z1,-1]]){Xt("z",Y,b.x0,b.x1,ht,b.h,v),r((b.x0+b.x1)/2,.75,Y+ht*.05,b.x1-b.x0,1.5,.1,F),r((b.x0+b.x1)/2,1.52,Y+ht*.1,b.x1-b.x0,.08,.16,a.brass);for(const Ct of[10.8,13.4])r(Ct,3.7,Y+ht*.06,1.5,1.9,.1,a.brass),r(Ct,3.7,Y+ht*.1,1.3,1.7,.04,u(new le({color:2300434,roughness:.35,metalness:.1})));r((b.x0+b.x1)/2,6.35,Y+ht*.1,b.x1-b.x0,.7,.12,u(new le({color:4853272,roughness:.95})))}const w={x0:15,x1:31,z0:-49,z1:-33,h:8.5},X=[{center:I,width:je.width,height:je.height}];lt(w.x0,w.x1,w.z0,w.z1,F,1.6),at(w.x0,w.x1,w.z0,w.z1,w.h,F),Xt("x",w.x0,w.z0,w.z1,1,w.h,v,X),Xt("x",w.x1,w.z0,w.z1,-1,w.h,v),Xt("z",w.z0,w.x0,w.x1,1,w.h,v,[{center:23,width:3.6,height:w.h}]),Xt("z",w.z1,w.x0,w.x1,-1,w.h,v),St("x",w.x0,I,je.width,je.height,1,a.corridorTrim);for(const[Y,ht,Ct,vt,ie]of[["x",w.x1,-1,w.z0,w.z1],["z",w.z0,1,w.x0,w.x1],["z",w.z1,-1,w.x0,w.x1]]){const xe=(vt+ie)/2,ye=ie-vt;Y==="x"?(r(ht+Ct*.06,.9,xe,.12,1.8,ye,F),r(ht+Ct*.12,1.84,xe,.16,.1,ye,a.brass)):(r(xe,.9,ht+Ct*.06,ye,1.8,.12,F),r(xe,1.84,ht+Ct*.12,ye,.1,.16,a.brass))}for(let Y=w.x0+4;Y<w.x1;Y+=4)r(Y,w.h-.2,(w.z0+w.z1)/2,.35,.4,w.z1-w.z0,F);Wt(3.6,5,At,3.6).position.set(23,4.6,w.z0-1.1);for(const Y of[-1,1])r(23+Y*1.95,4.6,w.z0-.55,.3,5.4,1.1,a.stone);r(23,1.95,w.z0-.55,4.2,.3,1.1,a.stone),r(23,7.25,w.z0-.55,4.2,.3,1.1,a.stone),Wt(3.6,2.1,v).position.set(23,1.05,w.z0),Wt(3.6,1.1,v).position.set(23,7.95,w.z0),te(ae(23,5,w.z0-.9),ae(22,.2,-42.5),1.6,2.6,gt,4);const W=w.x1-.45;for(const Y of[-1,1])r(W,1.7,I+Y*1.75,.9,3.4,.7,a.stone);r(W,2.95,I,.9,.9,2.8,a.stone),r(W+.38,1.25,I,.1,2.5,2.8,u(new le({color:525829,roughness:1}))),r(W-.2,.17,I,1.5,.1,4.4,a.stone),r(W-.55,3.5,I,1.3,.22,4.8,F);const U=Nt(new Rn(.9,2.2,3.6,4,1));U.rotateY(Math.PI/4);const st=new Qt(U,a.stone);st.position.set(W+.1,5.4,I),st.scale.set(.45,1,1),t.add(st);for(let Y=0;Y<5;Y++){const ht=new Qt(Nt(new Fe(.5+h()*.4,.9+h()*.6)),$t);ht.position.set(W+.1,.8,I-.8+Y*.4),ht.rotation.y=Math.PI/2+(h()-.5)*.8,t.add(ht)}for(const Y of[-.5,.3]){const ht=o(W+.05,.35,I+Y,.14,1.6,F);ht.rotation.x=Math.PI/2,ht.rotation.y=.3}r(w.x1-.08,4.4,-36.2,.1,2.7,3.5,a.brass),i.mountMural("harley",w.x1-.16,4.4,-36.2,3.2,2.4,-Math.PI/2),r(23.4,1.55,I,1.8,.12,3.8,F);for(const Y of[-1.35,1.35])r(23.4,.78,I+Y,1.6,1.45,1,F);r(23.9,.9,I,.1,1.2,1.7,F),r(25,.95,I,.8,.12,.9,F),r(25.4,2,I,.12,2.1,.9,u(new le({color:3803920,roughness:.9})));for(const Y of[-.35,.35])for(const ht of[-.3,.3])r(25+ht,.45,I+Y,.08,.8,.08,F);o(23.4,1.65,I+1.2,.16,.05,a.brass),o(23.4,1.95,I+1.2,.03,.6,a.brass),r(23.3,2.3,I+1.2,.5,.18,.32,u(new le({color:1923637,emissive:3111494,emissiveIntensity:.7,roughness:.3}))),r(23.3,2.2,I+1.2,.4,.04,.22,dt);for(let Y=0;Y<6;Y++){const ht=new Qt(Nt(new Fe(.42,.58)),pt);ht.rotation.set(-Math.PI/2,0,h()*1.2-.6),ht.position.set(23+h()*.7,1.63+Y*.003,I-1.2+h()*1.8),t.add(ht)}const ct=c(mg(31,e)),it=Wt(6.5,4.8,u(new le({map:ct,roughness:1})),6.5);it.rotation.x=-Math.PI/2,it.rotation.z=Math.PI/2,it.position.set(22.6,.14,I);const wt=Ce(1.4,5.2,.55,F,B);for(let Y=w.x0+1.2;Y<w.x1-.8;Y+=1.42)wt(Y,2.72,w.z1-.35,0);const Zt=new Qt(Nt(new Ri(1.1,.06,6,28)),a.iron);Zt.rotation.x=Math.PI/2,Zt.position.set(22,6.9,I),t.add(Zt),o(22,7.7,I,.03,1.6,a.iron);for(let Y=0;Y<6;Y++){const ht=Y/6*Math.PI*2;o(22+Math.cos(ht)*1.1,7.05,I+Math.sin(ht)*1.1,.06,.3,Y===4?a.deadLamp:i.mats.lampMaterial)}Ht([[18,-36,2.2,.4]])}{const I=Ye,b=28.2,w=9.6,X=9.4,R=5,W=4.6,U={x0:8.94,x1:b-w+.2,z0:I-2.2,z1:I+2.2,h:6.8};lt(U.x0,U.x1,U.z0,U.z1,L,2.2),at(U.x0,U.x1,U.z0,U.z1,U.h,z);for(const[Jt,ue]of[[U.z0,1],[U.z1,-1]]){Xt("z",Jt,U.x0,U.x1,ue,U.h,E),Mt("z",Jt,U.x0,U.x1,ue,a.corridorTrim),r(13.6,3.2,Jt+ue*.03,1.6,2.2,.04,u(new le({color:329478,roughness:1})));for(let pe=12.9;pe<=14.31;pe+=.2)he(pe,Jt+ue*.1,2.2,2.1)}i.oldLantern(11.2,5,I-.9,0,!1),i.oldLantern(16.4,5,I+.9,0,!0);for(const[Jt,ue]of[[11.2,I-.9],[16.4,I+.9]])o(Jt,6.3,ue,.025,1,a.iron);Xt("x",U.x1,U.z0,U.z1,-1,U.h,E,[{center:I,width:je.width,height:W}]),Ht([[12,I+.9,2.2,.3],[15.5,I-.7,1.8,1.2]]);const st=c(gg(e)),ct=new Qt(Nt(new ss(w,e?40:64)),u(new le({map:st,roughness:.45,metalness:.08})));ct.rotation.x=-Math.PI/2,ct.position.set(b,.125,I),ct.receiveShadow=!e,t.add(ct);const it=[{theta:Math.PI*1.5,width:je.width,height:W},{theta:Math.PI,width:3.6,height:W},{theta:Math.PI/2,width:3,height:W}].map(Jt=>({...Jt,half:Math.asin(Jt.width/2/w)})).sort((Jt,ue)=>Jt.theta-ue.theta),wt=u(new le({map:d.map,...d.bump?{bumpMap:d.bump,bumpScale:.05}:{},...d.rough?{roughnessMap:d.rough}:{roughness:.9},side:an})),Zt=(Jt,ue,pe,Be)=>{const ze=new Qt(Nt(new Rn(w,w,Be-pe,Math.max(4,Math.round(48*ue/(Math.PI*2))),1,!0,Jt,ue)),wt);ze.position.set(b,(pe+Be)/2,I),t.add(ze)};for(let Jt=0;Jt<it.length;Jt++){const ue=it[Jt],pe=it[(Jt+1)%it.length],Be=ue.theta+ue.half,ze=pe.theta-pe.half+(Jt===it.length-1?Math.PI*2:0);Zt(Be,ze-Be,0,X),Zt(ue.theta-ue.half,ue.half*2,ue.height,X)}const Y=new Qt(Nt(new Rr(w,40,14,0,Math.PI*2,0,Math.PI/2)),u(new le({color:3818043,roughness:.95,side:an})));Y.position.set(b,X,I),t.add(Y);for(let Jt=0;Jt<12;Jt++){const ue=Jt/12*Math.PI*2,pe=Array.from({length:9},(Be,ze)=>{const vn=ze/8*(Math.PI/2-.14);return ae(b+Math.cos(ue)*Math.cos(vn)*(w-.15),X+Math.sin(vn)*(w-.15),I+Math.sin(ue)*Math.cos(vn)*(w-.15))});t.add(new Qt(Nt(new gi(new Ai(pe),20,.13,6,!1)),a.corridorTrim))}const ht=new Qt(Nt(new Ri(w-.1,.2,6,64)),a.corridorTrim);ht.rotation.x=Math.PI/2,ht.position.set(b,X,I),t.add(ht);const Ct=new Qt(Nt(new ss(1.3,32)),u(new Ue({color:12178400,toneMapped:!1})));Ct.rotation.x=Math.PI/2,Ct.position.set(b,X+w-.35,I),t.add(Ct),te(ae(b,X+w-.4,I),ae(b,.3,I),1.2,3,gt);const ie=ur.map(Jt=>c(_g(Jt.name,Jt.logo,e))).map(Jt=>u(new le({map:Jt,emissiveMap:Jt,emissive:16777215,emissiveIntensity:.42,roughness:.7}))),xe=(Jt,ue)=>Nt(new Fe(Jt,ue)),ye=Ce(1.75,X-R-1,.6,F,B),Ve=2*Math.asin(.9/(w-.35)),fn=xe(1.44,.9),xn=[];for(let Jt=0;Jt<Math.PI*2-Ve/2;Jt+=Ve){const ue=b+Math.sin(Jt)*(w-.35),pe=I+Math.cos(Jt)*(w-.35);it.some(ze=>Math.abs(Math.atan2(Math.sin(Jt-ze.theta),Math.cos(Jt-ze.theta)))<ze.half+Ve*.5)||xn.push(Jt),ye(ue,R+.25+(X-R-1)/2,pe,Jt+Math.PI)}const nt=Jt=>((Math.PI/2-Jt)%(Math.PI*2)+Math.PI*2)%(Math.PI*2);[...xn].sort((Jt,ue)=>nt(Jt)-nt(ue)).forEach((Jt,ue)=>{const pe=(Mi,ri)=>ae(b+Math.sin(Jt)*(w-Mi),ri,I+Math.cos(Jt)*(w-Mi)),Be=Jt+Math.PI,ze=r(0,0,0,1.72,1.5,.16,F);ze.position.copy(pe(.25,.87)),ze.rotation.y=Be;const vn=r(0,0,0,1.6,1.06,.08,F);vn.position.copy(pe(.25,2.55)),vn.rotation.y=Be;const vi=r(0,0,0,1.72,.08,.2,a.brass);vi.position.copy(pe(.25,1.66)),vi.rotation.y=Be;const Dn=new Qt(fn,ie[ue%ie.length]);Dn.position.copy(pe(.3,2.55)),Dn.rotation.y=Be,t.add(Dn),Dn.userData.sponsorIndex=ue%ie.length,f.push(Dn)});const Yt=new Qt(Nt(new Ma(w-1.6,w-.05,64)),u(new le({map:T,roughness:.6,side:we})));Yt.rotation.x=-Math.PI/2,Yt.position.set(b,R,I),t.add(Yt);const jt=new Qt(Nt(new Rn(w-1.6,w-1.6,.3,64,1,!0)),F);jt.position.set(b,R-.15,I),t.add(jt);const oe=new Qt(Nt(new Ri(w-1.6,.05,6,72)),a.brass);oe.rotation.x=Math.PI/2,oe.position.set(b,R+1.05,I),t.add(oe);for(let Jt=0;Jt<64;Jt++){const ue=Jt/64*Math.PI*2;he(b+Math.sin(ue)*(w-1.6),I+Math.cos(ue)*(w-1.6),1,R+.02)}for(const[Jt,ue,pe,Be]of[[.3,3.3,3.4,.36],[.55,2.7,2.8,.2]]){const ze=new Qt(Nt(new Rn(ue,pe,Be,48)),a.stone);ze.position.set(b,Jt,I),ze.receiveShadow=!0,t.add(ze)}const ee={x0:b-2.4,x1:b+2.4,z0:I-w-5.4,z1:I-w+.3,h:W};lt(ee.x0,ee.x1,ee.z0,ee.z1,A,2),at(ee.x0,ee.x1,ee.z0,ee.z1,ee.h,z),Xt("z",ee.z0,ee.x0,ee.x1,1,ee.h,v),Xt("x",ee.x0,ee.z0,ee.z1,1,ee.h,v),Xt("x",ee.x1,ee.z0,ee.z1,-1,ee.h,v);const Ne=Ce(1.3,3.6,.8,D,V);for(const Jt of[ee.x0+.8,ee.x0+2.15,ee.x1-.8])Ne(Jt,1.92,ee.z0+.5,0);for(let Jt=0;Jt<8;Jt++)_e(ee.x0+1+h()*3,.14,ee.z0+1.6+h()*2,h()*3);const me={x0:b+w-.3,x1:b+w+3,z0:I-1.6,z1:I+1.6,h:W};lt(me.x0,me.x1,me.z0,me.z1,F,1.6),at(me.x0,me.x1,me.z0,me.z1,me.h,F),Xt("x",me.x1,me.z0,me.z1,-1,me.h,v),Xt("z",me.z0,me.x0,me.x1,1,me.h,v),Xt("z",me.z1,me.x0,me.x1,-1,me.h,v),r(me.x1-.6,1.25,I,.9,.1,1.8,F),r(me.x1-.6,.62,I,.8,1.15,.1,F),r(me.x1-.45,1.6,I-.5,.2,.5,.2,dt),Ut("SPONSORS",ae(U.x1-.1,5.3,I),-Math.PI/2,2.4),Me(b-6,I+7,b+6,I+6.5,10)}const ne=[],C=(I,b,w,X=!1)=>{if(!w.length)return;const R=new Ec(I,b,w.length);w.forEach((W,U)=>R.setMatrixAt(U,W)),R.instanceMatrix.needsUpdate=!0,R.castShadow=X,R.receiveShadow=!e,R.computeBoundingSphere(),t.add(R),ne.push(R)};C(Nt(new Rn(.045,.045,1,6)),a.iron,de,!e),C(Nt(new Ar(.16,0)),a.corridorTrim,k),C(Nt(new si(.34,.02,.44)),pt,re);for(const I of bt)C(I.geometry,[I.side,I.side,I.side,I.side,I.front,I.front],I.matrices,!e);const S=Array.from({length:e?2:3},()=>{const I=new gr(16777215,0,10,2);return t.add(I),I});let Z=null,xt=[];return{setActive:I=>{I==="hall"||I===Z||(Z=I,xt=Eg[I].slice(0,S.length),S.forEach((b,w)=>{const X=xt[w];b.intensity=X?X.intensity:0,X&&(b.position.set(...X.position),b.color.setHex(X.color),b.distance=X.distance)}))},animate:I=>{const b=I/1e3;xt.forEach((w,X)=>{const R=S[X];if(w.mode==="fire")R.intensity=w.intensity*(.8+.12*Math.sin(b*9.1+X)+.08*Math.sin(b*23.7+X*2));else if(w.mode==="buzz"){const W=Math.sin(b*1.3+X*4)*Math.sin(b*7.1+X)>.9;R.intensity=w.intensity*(W?.18:.95+.05*Math.sin(b*120))}}),ut.emissiveIntensity=Math.sin(b*1.3)*Math.sin(b*7.1)>.9?.3:1.6,$t.opacity=.7+.25*Math.sin(b*11)*Math.sin(b*4.3)},sponsorMeshes:f,dispose:()=>{l.forEach(I=>I.dispose()),ne.forEach(I=>I.dispose()),S.forEach(I=>I.dispose())}}}ms.registerPlugin(Yl);const wi=jc,jo=[{at:0,position:[-17,7.4,46],look:[0,9.5,-25]},{at:.25,position:[-9,5.8,33],look:[0,7,-24]},{at:.48,position:[0,3.7,25],look:[0,4.2,-29]},{at:.7,position:[0,3.5,-15],look:[0,3.8,-52]},{at:1,position:[0,3.2,-43],look:[0,3.4,-67]}],kl=[{at:0,position:[-4,6.85,62],look:[0,17.7,-25]},{at:.25,position:[-4,4.8,48],look:[0,10.5,-24]},{at:.48,position:[0,3.7,36],look:[0,4.2,-29]},...jo.slice(3)];function wg(i,t=!1){const e=document.createElement("canvas");e.width=t?320:640,e.height=t?240:480;const n=e.getContext("2d"),s=new Qe(e);return new Oc(i).load(tu,r=>{const{naturalWidth:o,naturalHeight:a}=r;n.drawImage(r,o*.215,a*.015,o*.59,a*.79,0,0,e.width,e.height);const l=n.getImageData(0,0,e.width,e.height),c=l.data;let u=37;for(let h=0;h<c.length;h+=4){const f=Math.max(c[h],c[h+1],c[h+2]),d=dn.smoothstep(f,18,84);u=Math.imul(u,1664525)+1013904223|0;const g=(u>>>24)/255,M=1-dn.smoothstep(Math.floor(h/(e.width*4)),e.height*.82,e.height);c[h+3]=255*d*M*(.47+.43*g);for(let m=0;m<3;m++){const p=c[h+m];c[h+m]=.4*p+.6*Math.round(p/24)*24}}n.putImageData(l,0,0),s.needsUpdate=!0}),s}function bg(i=!1){const t=document.createElement("canvas"),e=i?.5:1;t.width=t.height=256*e;const n=t.getContext("2d");e!==1&&n.scale(e,e),n.fillStyle="#53665b",n.fillRect(0,0,256,256);let s=9127;const r=()=>(s=s*16807%2147483647)/2147483647;for(let a=0;a<256;a+=25){const l=Math.floor(a/25)%2?30:0;for(let c=-l;c<256;c+=65){n.fillStyle=r()>.5?"#6c7d72":"#617467",n.fillRect(c+2,a+2,61,21),n.fillStyle="#405448",n.fillRect(c,a,1.5,25);for(let u=0;u<85;u++)n.fillStyle=r()>.5?"#b1c2aa20":"#10201924",n.fillRect(c+r()*61,a+r()*22,.7+r()*3,.7+r()*2)}}for(let a=0;a<72;a++){const l=r()*256,c=r()*256,u=7+r()*27,h=n.createRadialGradient(l,c,0,l,c,u);h.addColorStop(0,a%3?"#172d2470":"#151713a0"),h.addColorStop(1,"#15171300"),n.fillStyle=h,n.fillRect(l-u,c-u,u*2,u*2)}for(let a=0;a<95;a++){const l=r()*256,c=r()*256;n.fillStyle=a%4?"#b2ae8b52":"#1b261caa",n.fillRect(l,c,2+r()*9,1+r()*5)}n.strokeStyle="#17221cc4",n.lineWidth=1.6;for(let a=0;a<11;a++){let l=r()*256,c=r()*256;n.beginPath(),n.moveTo(l,c);for(let u=0;u<5;u++)l+=(r()-.4)*16,c+=r()*12,n.lineTo(l,c);n.stroke()}const o=new Qe(t);return o.colorSpace=Te,o.wrapS=o.wrapT=ii,o.repeat.set(3,2),o.anisotropy=i?1:4,o}function Ag(i=!1){const t=document.createElement("canvas"),e=i?.5:1;t.width=t.height=256*e;const n=t.getContext("2d");e!==1&&n.scale(e,e),n.fillStyle="#364b42",n.fillRect(0,0,256,256);for(let r=0;r<16;r++){const o=r*16,a=r%2?13:0;n.fillStyle=r%3?"#43574c":"#3b5045",n.fillRect(0,o,256,14),n.fillStyle="#30453a",n.fillRect(0,o+14,256,2);for(let l=-a;l<256;l+=27)n.fillRect(l,o,1,15)}const s=new Qe(t);return s.colorSpace=Te,s.wrapS=s.wrapT=ii,s.repeat.set(3,3),s.anisotropy=i?1:4,s}const bi={width:14,height:5.8,top:12.1};function Rg(i,t,e,n=!1){const s=document.createElement("canvas"),r=n?.5:1,o=2048,a=848;s.width=o*r,s.height=a*r;const l=s.getContext("2d");r!==1&&l.scale(r,r);const c=o/bi.width,u=(G,V)=>[(G+bi.width/2)*c,(bi.top-V)*c],h=G=>G.getPoints(480).sort((V,D)=>V.x-D.x),f=h(i),d=h(t),g=(G,V)=>{let D=1;for(;D<G.length-1&&G[D].x<V;)D++;const z=G[D-1],K=G[D];return z.y+(K.y-z.y)*dn.clamp((V-z.x)/(K.x-z.x||1),0,1)},M=G=>(g(f,G)+g(d,G))/2,m=Math.min(...[-5.5,-3,0,3,5.5].map(G=>g(f,G)-g(d,G))),p=6.15,x=600,E=[];let v=0;for(let G=0;G<=x;G++){const V=-p+2*p*G/x;if(G){const D=E[G-1].x;v+=Math.hypot(V-D,M(V)-M(D))}E.push({x:V,length:v})}const L=G=>{let V=1;for(;V<E.length-1&&E[V].length<G;)V++;const D=E[V-1],z=E[V];return D.x+(z.x-D.x)*(G-D.length)/(z.length-D.length||1)},A="ARKHAM ASYLUM",_="Cinzel, Georgia, serif",T=new Qe(s);T.colorSpace=Te,T.anisotropy=n?1:4;const F=G=>()=>{G=G+1831565813|0;let V=Math.imul(G^G>>>15,1|G);return V=V+Math.imul(V^V>>>7,61|V)^V,((V^V>>>14)>>>0)/4294967296},N={2:{turn:-.09,drop:.05},9:{turn:.27,drop:.16}},B=(G=!0)=>{const V=F(1913);l.clearRect(0,0,o,a),l.font=`700 100px ${_}`;const D=l.measureText("H").actualBoundingBoxAscent/100||.69,z=.1,K=mt=>(l.font=`700 ${mt}px ${_}`,[...A].map(gt=>(gt===" "?l.measureText("M").width*.55:l.measureText(gt).width)+mt*z));let q=m*.62*c/D,pt=K(q);const et=v*c*.94,ut=pt.reduce((mt,gt)=>mt+gt,0);ut>et&&(q*=et/ut,pt=K(q));const dt=pt.reduce((mt,gt)=>mt+gt,0)/c,zt=D*q;l.textAlign="center",l.textBaseline="alphabetic",l.lineJoin="round";const $t=[];let ot=(v-dt)/2;for(let mt=0;mt<A.length;mt++){const gt=pt[mt]/c,Gt=L(ot+gt/2);if(ot+=gt,A[mt]===" ")continue;const Nt=A[mt],Wt=l.measureText(Nt).width,Xt=(M(Gt+.01)-M(Gt-.01))/.02,[lt,at]=u(Gt,M(Gt));l.save(),l.translate(lt,at+(V()-.5)*zt*.06),l.rotate(-Math.atan(Xt)+(V()-.5)*.07);const Mt=N[mt];if(Mt){const Ht=-Wt/2,Rt=-zt/2;l.translate(Ht,Rt+Mt.drop*zt),l.rotate(Mt.turn),l.translate(-Ht,-Rt)}const St=zt/2;l.shadowColor="rgba(126, 196, 138, .5)",l.shadowBlur=q*.22,l.fillStyle="#0d120f",l.fillText(Nt,0,St),l.shadowColor="transparent",l.shadowBlur=0,l.lineWidth=q*.06,l.strokeStyle="#0e0b07",l.strokeText(Nt,0,St);const Ut=l.createLinearGradient(0,-zt/2,0,St);Ut.addColorStop(0,"#ddd2ad"),Ut.addColorStop(.45,"#b4a57a"),Ut.addColorStop(1,"#6a5634"),l.fillStyle=Ut,l.fillText(Nt,0,St);const Tt=l.getTransform(),te=1+Math.floor(V()*3);for(let Ht=0;Ht<te;Ht++){const Rt=Tt.transformPoint(new DOMPoint((V()-.5)*Wt*.75,St-q*.02));$t.push({x:Rt.x,y:Rt.y,length:q*(.12+V()*V()*.75),width:q*(.018+V()*.03)})}l.restore()}for(const mt of $t){const gt=l.createLinearGradient(0,mt.y,0,mt.y+mt.length);gt.addColorStop(0,"rgba(104, 46, 22, .85)"),gt.addColorStop(.7,"rgba(74, 32, 16, .45)"),gt.addColorStop(1,"rgba(60, 26, 12, 0)"),l.fillStyle=gt,l.beginPath(),l.moveTo(mt.x-mt.width,mt.y),l.quadraticCurveTo(mt.x-mt.width*.3,mt.y+mt.length*.6,mt.x,mt.y+mt.length),l.quadraticCurveTo(mt.x+mt.width*.3,mt.y+mt.length*.6,mt.x+mt.width,mt.y),l.closePath(),l.fill(),l.beginPath(),l.arc(mt.x,mt.y+mt.length*.82,mt.width*.55,0,Math.PI*2),l.fillStyle="rgba(70, 30, 14, .35)",l.fill()}l.globalCompositeOperation="source-atop";const At=G?n?60:140:0;for(let mt=0;mt<At;mt++)l.fillStyle=V()<.35?`rgba(62, 104, 82, ${.18+V()*.22})`:`rgba(28, 20, 10, ${.15+V()*.3})`,l.beginPath(),l.arc(V()*o,V()*a,q*(.03+V()*.12),0,Math.PI*2),l.fill();l.globalCompositeOperation="destination-out";const Bt=G?n?700:2600:0;for(let mt=0;mt<Bt;mt++)l.globalAlpha=.45+V()*.55,l.beginPath(),l.arc(V()*o,V()*a,.6+V()*V()*q*.03,0,Math.PI*2),l.fill();l.globalAlpha=1,l.globalCompositeOperation="source-over",T.needsUpdate=!0};if(document.fonts.check("700 100px Cinzel"))B(!0);else{B(!1);const G="gate-lettering-font";e.itemStart(G),document.fonts.load("700 100px Cinzel").catch(()=>{}).finally(()=>{B(!0),e.itemEnd(G)})}return T}function Cg(i=!1){const t=document.createElement("canvas"),e=i?.5:1;t.width=t.height=1024*e;const n=t.getContext("2d");e!==1&&n.scale(e,e);const s=512,r=n.createRadialGradient(s,s,60,s,s,500);r.addColorStop(0,"#efe2bd"),r.addColorStop(.72,"#d9c79a"),r.addColorStop(1,"#a58f61"),n.fillStyle=r,n.beginPath(),n.arc(s,s,506,0,Math.PI*2),n.fill();for(let l=0;l<26;l++){const c=l*2.39996,u=90+l*53%360;n.fillStyle=`rgba(70, 52, 28, ${.03+l%5*.012})`,n.beginPath(),n.arc(s+Math.cos(c)*u,s+Math.sin(c)*u,40+l*17%70,0,Math.PI*2),n.fill()}n.strokeStyle="#20180f",n.lineWidth=6;for(const l of[470,404])n.beginPath(),n.arc(s,s,l,0,Math.PI*2),n.stroke();for(let l=0;l<60;l++){const c=l/60*Math.PI*2,u=l%5===0;n.lineWidth=u?12:5,n.beginPath(),n.moveTo(s+Math.sin(c)*470,s-Math.cos(c)*470),n.lineTo(s+Math.sin(c)*(u?404:440),s-Math.cos(c)*(u?404:440)),n.stroke()}const o=["XII","I","II","III","IIII","V","VI","VII","VIII","IX","X","XI"];n.fillStyle="#1a130b",n.font="bold 86px Georgia, serif",n.textAlign="center",n.textBaseline="middle",o.forEach((l,c)=>{const u=c/12*Math.PI*2;n.save(),n.translate(s+Math.sin(u)*330,s-Math.cos(u)*330),n.rotate(u),n.scale(.78,1),n.fillText(l,0,4),n.restore()}),n.font="italic 600 34px Georgia, serif",n.fillStyle="#3a2c18",n.fillText("ARKHAM",s,s-170);const a=new Qe(t);return a.colorSpace=Te,a.anisotropy=i?1:4,a}function Vl(i,t,e,n,s,r,o){const a=s/2,l=s-72,c=r-n,u=hi(t.time),h=hi(t.venue),f=hi(t.fee),d=hi(t.prizePool),g=hi(t.teamSize),M=hi(t.maxParticipants),m=hi(t.registrationDeadline);i.textAlign="center",i.textBaseline="alphabetic";let p=n+Math.min(46,c*.2);o?(i.fillStyle=e,i.font="700 22px Barlow, sans-serif",i.fillText(t.kind.toUpperCase(),a,p,l),p+=38,i.fillStyle="#f4f0e4",i.font="40px Anton, Impact, sans-serif",i.fillText(t.title.toUpperCase(),a,p,l),p+=34):(i.fillStyle=e,i.font="700 22px Barlow, sans-serif",i.fillText(`${t.title.toUpperCase()}  ·  ${t.kind.toUpperCase()}`,a,p,l),p+=34),d&&(i.fillStyle="#f2dfa6",i.font="700 25px Barlow, sans-serif",i.fillText(`PRIZE POOL: ${d}`,a,p,l),p+=32);const x=[u?`TIME: ${u}`:null,h?`VENUE: ${h}`:null].filter(Boolean).join("   ·   ");x&&(i.fillStyle="#dce6d0",i.font="600 21px Barlow, sans-serif",i.fillText(x,a,p,l),p+=28);const E=[g?`TEAM: ${g}`:null,M?`MAX: ${M}`:null,f?`FEE: ${f}`:null,m?`REG BY: ${m}`:null].filter(Boolean).join("  ·  ");E&&(i.fillStyle="#aebea6",i.font="600 19px Barlow, sans-serif",i.fillText(E,a,p,l))}function Pg(i,t,e,n=!1){const s=i,r=document.createElement("canvas"),o=n?.7:1,a=640,l=840;r.width=Math.round(a*o),r.height=Math.round(l*o);const c=r.getContext("2d");o!==1&&c.scale(o,o);const u=["#bed18c","#cf936f","#a8c6ba","#e0c486"][t%4];c.fillStyle="#111b18",c.fillRect(0,0,640,840),c.fillStyle=u,c.fillRect(24,24,592,8),c.fillRect(24,808,592,8),c.strokeStyle="#a9b99b80",c.lineWidth=2,c.strokeRect(40,48,560,744),c.strokeRect(52,60,536,720),c.fillStyle="#dfe4d4",c.textAlign="left",c.font="700 26px Barlow, sans-serif",c.fillText("ENVI 9   /   ARKHAM FILE",78,108),c.fillStyle=u,c.font="700 24px Barlow, sans-serif",c.fillText(i.kind.toUpperCase(),78,160),c.strokeStyle=u,c.lineWidth=5,c.beginPath(),c.arc(320,294,96,0,Math.PI*2),c.stroke(),c.font="italic 176px Georgia, serif",c.textAlign="center",c.fillText(String(t+1).padStart(2,"0"),320,354);const h=i.title.toUpperCase().split(" "),f=[];let d="";c.font="58px Anton, Impact, sans-serif";for(const M of h){const m=d?`${d} ${M}`:M;c.measureText(m).width>500&&d?(f.push(d),d=M):d=m}d&&f.push(d),c.fillStyle="#f2f0e6",c.font="58px Anton, Impact, sans-serif",f.slice(0,2).forEach((M,m)=>c.fillText(M,320,470+m*64)),i.preview?(c.textAlign="left",c.font="700 25px Barlow, sans-serif",c.fillStyle=u,c.fillText("DATE TO BE ANNOUNCED",78,752)):(c.strokeStyle="#a9b99b55",c.lineWidth=1.5,c.beginPath(),c.moveTo(78,560),c.lineTo(562,560),c.stroke(),Vl(c,s,u,566,a,780,!1));const g=new Qe(r);if(g.colorSpace=Te,g.anisotropy=n?1:4,i.eventPoster){const M=new Image;M.decoding="async",M.onload=()=>{const m=a/l/e,p=M.naturalWidth/M.naturalHeight;c.fillStyle="#111b18",c.fillRect(0,0,a,l);{const x=Math.min(l*.66,a/p/m),E=x*p*m;if(c.drawImage(M,(a-E)/2,0,E,x),c.fillStyle="#111b18",c.fillRect(0,x,a,l-x),c.strokeStyle=u,c.lineWidth=3,c.beginPath(),c.moveTo(28,x+2),c.lineTo(a-28,x+2),c.stroke(),!i.preview)Vl(c,s,u,x+12,a,l,!0);else{const v=x+(l-x)*.32;c.textAlign="center",c.fillStyle=u,c.font="700 26px Barlow, sans-serif",c.fillText("EVENT DETAILS",320,v),c.fillStyle="#f2f0e6",c.font="44px Anton, Impact, sans-serif",c.fillText("TO BE ANNOUNCED",320,v+56),c.fillStyle="#a9b99b",c.font="500 22px Barlow, sans-serif",c.fillText("Fees, dates and registration pending",320,v+98)}}g.needsUpdate=!0},M.src=eu(i.eventPoster)}return g}function Lg(){const i=document.createElement("canvas");i.width=768,i.height=160;const t=i.getContext("2d");t.fillStyle="#111713",t.fillRect(0,0,768,160),t.strokeStyle="#c2a66e",t.lineWidth=8,t.strokeRect(9,9,750,142),t.fillStyle="#e1c98e",t.textAlign="center",t.textBaseline="middle",t.font="68px Anton, Impact, sans-serif",t.fillText("MAIN EVENT",384,84);const e=new Qe(i);return e.colorSpace=Te,e}function Wl(i=!1,t=!1){const e=document.createElement("canvas"),n=t?256:512,s=t?.5:1;e.width=e.height=n;const r=e.getContext("2d");s!==1&&r.scale(s,s);let o=i?4251:8713;const a=()=>(o=o*16807%2147483647)/2147483647;if(r.fillStyle=i?"#3b4039":"#878679",r.fillRect(0,0,512,512),i){for(let u=0;u<8;u++)for(let h=0;h<8;h++)r.fillStyle=(h+u)%2?"#8b8977":"#343e38",r.fillRect(h*64+2,u*64+2,60,60),r.strokeStyle="#b9ad8128",r.strokeRect(h*64+6,u*64+6,52,52);for(let u=0;u<(t?80:170);u++){const h=a()*512,f=a()*512,d=4+a()*28,g=r.createRadialGradient(h,f,0,h,f,d);g.addColorStop(0,u%3?"#191d13a0":"#574d3270"),g.addColorStop(1,"#191d1300"),r.fillStyle=g,r.fillRect(h-d,f-d,d*2,d*2)}for(let u=0;u<(t?45:90);u++){const h=a()*512,f=a()*512;r.fillStyle=u%3?"#151d1880":"#ddd2a34f",r.beginPath(),r.moveTo(h,f),r.lineTo(h+a()*13,f-a()*5),r.lineTo(h+a()*9,f+a()*12),r.fill()}}const l=r.getImageData(0,0,n,n);for(let u=0;u<l.data.length;u+=4){const h=(a()-.5)*28;for(let f=0;f<3;f++)l.data[u+f]+=h}r.putImageData(l,0,0);for(let u=0;u<(t?32:65);u++){const h=a()*512,f=a()*512,d=20+a()*110,g=r.createRadialGradient(h,f,0,h,f,d);g.addColorStop(0,u%3?"#262e232b":"#ded8bf26"),g.addColorStop(1,"transparent"),r.fillStyle=g,r.fillRect(h-d,f-d,d*2,d*2)}r.strokeStyle="#252d273d",r.lineWidth=.8;for(let u=0;u<8;u++){let h=a()*512,f=a()*512;r.beginPath(),r.moveTo(h,f);for(let d=0;d<7;d++)h+=(a()-.5)*32,f+=a()*22,r.lineTo(h,f);r.stroke()}const c=new Qe(e);return c.colorSpace=Te,c.wrapS=c.wrapT=ii,c.anisotropy=t?1:4,i&&c.repeat.set(3,12),c}function Ig(i=!1){const t=document.createElement("canvas"),e=i?.67:1;t.width=Math.round(600*e),t.height=Math.round(900*e);const n=t.getContext("2d");e!==1&&n.scale(e,e);const s=new Image,r=()=>{if(n.fillStyle="#d1c3a0",n.fillRect(0,0,600,900),n.fillStyle="#322921",n.fillRect(22,22,556,856),n.fillStyle="#d1c3a0",n.fillRect(29,29,542,842),n.textAlign="center",n.fillStyle="#251f1a",n.font="bold 86px Georgia, serif",n.fillText("WANTED",300,118),n.font="bold 24px Georgia, serif",n.fillText("ARKHAM ASYLUM  /  CASE 001",300,155),n.fillStyle="#201d1a",n.fillRect(62,183,476,503),s.complete&&s.naturalWidth){const c=Math.min(s.naturalWidth,s.naturalHeight*476/503),u=(s.naturalWidth-c)*.67;n.drawImage(s,u,0,c,s.naturalHeight,62,183,476,503)}n.fillStyle="#251f1a",n.font="48px Anton, Impact, sans-serif",n.fillText("THE JOKER",300,748),n.fillStyle="#8f2730",n.fillRect(56,767,488,57),n.fillStyle="#f4e9ce",n.font="bold 31px Georgia, serif",n.fillText("REWARD  $1,000,000",300,806),n.fillStyle="#251f1a",n.font="15px Georgia, serif",n.fillText("FICTIONAL ARKHAM NOTICE  ·  DO NOT APPROACH",300,842),o.needsUpdate=!0},o=new Qe(t);return o.colorSpace=Te,s.onload=r,s.src="/joker-cinema.webp",r(),o}function Xl(i,t=!1){const e=document.createElement("canvas"),n=t?.5:1;e.width=1024*n,e.height=450*n;const s=e.getContext("2d");if(n!==1&&s.scale(n,n),s.textAlign="center",s.textBaseline="middle",s.globalAlpha=.68,i==="laugh")s.translate(512,215),s.rotate(-.13),s.font="bold 116px Georgia, serif",s.fillStyle="#681e27",s.fillText("HA  HA  HA",0,0),s.lineWidth=7,s.strokeStyle="#ac844f",s.beginPath(),s.moveTo(-320,92),s.quadraticCurveTo(40,155,325,70),s.stroke();else{s.fillStyle="#791c2c";for(let o=0;o<5;o++){const a=170+o*170,l=160+o%2*36;s.beginPath(),s.moveTo(a,l-60),s.lineTo(a+45,l),s.lineTo(a,l+60),s.lineTo(a-45,l),s.closePath(),s.fill(),s.strokeStyle="#e2d1ad",s.lineWidth=6,s.stroke()}s.font="bold 62px Georgia, serif",s.fillText("H  ♥  J",512,350)}const r=new Qe(e);return r.colorSpace=Te,r}function ql(i=!1){const t=document.createElement("canvas"),e=i?.5:1;t.width=t.height=512*e;const n=t.getContext("2d");e!==1&&n.scale(e,e);let s=5583;const r=()=>(s=s*16807%2147483647)/2147483647;for(let a=0;a<14;a++){let l=55+r()*402,c=r()*160;n.strokeStyle=a%3?"#1019149c":"#242719bf",n.lineWidth=.8+r()*1.5,n.beginPath(),n.moveTo(l,c);for(let u=0;u<10;u++)l+=(r()-.54)*32,c+=13+r()*26,n.lineTo(l,c),u%3===0&&(n.moveTo(l,c),n.lineTo(l+(r()-.5)*68,c+8+r()*28),n.moveTo(l,c));n.stroke()}const o=new Qe(t);return o.colorSpace=Te,o}function Dg(i=!1){const t=document.createElement("canvas"),e=i?.67:1;t.width=Math.round(720*e),t.height=Math.round(900*e);const n=t.getContext("2d");e!==1&&n.scale(e,e),n.fillStyle="#171c18",n.fillRect(0,0,720,900),n.strokeStyle="#b99c69",n.lineWidth=7,n.strokeRect(28,28,664,844),n.strokeStyle="#97a980",n.lineWidth=2,n.strokeRect(43,43,634,814),n.textAlign="center",n.fillStyle="#d7cba9",n.font="45px Anton, Impact, sans-serif",n.fillText("THE PROGRAMME",360,118),n.fillStyle="#bbd57d",n.font="600 24px Barlow, Arial, sans-serif",n.fillText("ENVI 9  /  ARKHAM EVENT WING",360,160),n.textAlign="left";const s=Math.min(78,Math.floor(580/Math.max(1,wi.length)));wi.forEach((o,a)=>{const l=224+a*s;n.fillStyle=a===0?"#d9a065":a%2?"#c8dca0":"#ece4cb",n.font="25px Anton, Impact, sans-serif",n.fillText(String(a+1).padStart(2,"0"),72,l),n.font="600 24px Barlow, Arial, sans-serif",n.fillText(o.title.toUpperCase(),128,l,310);const c=hi(o.venue)??(o.preview?"TBA":o.kind);n.textAlign="right",n.fillStyle="#aeb8a2",n.font="600 18px Barlow, Arial, sans-serif",n.fillText(c.toUpperCase(),648,l,195),n.textAlign="left",n.strokeStyle="#78846d78",n.lineWidth=1,n.beginPath(),n.moveTo(72,l+Math.round(s*.28)),n.lineTo(648,l+Math.round(s*.28)),n.stroke()}),n.fillStyle="#c7bda4",n.textAlign="center",n.font="600 20px Barlow, Arial, sans-serif",n.fillText("CLICK ANY WALL POSTER FOR FULL DETAILS",360,838);const r=new Qe(t);return r.colorSpace=Te,r.anisotropy=i?1:4,r}function Ng(i=!1){const t=document.createElement("canvas"),e=i?.5:1;t.width=t.height=512*e;const n=t.getContext("2d");e!==1&&n.scale(e,e);let s=4621;const r=()=>(s=s*16807%2147483647)/2147483647;for(let o=0;o<18;o++){const a=90+r()*330,l=100+r()*310,c=11+r()*36,u=n.createRadialGradient(a,l,c*.2,a,l,c);u.addColorStop(0,"#790911e3"),u.addColorStop(.6,"#56060dc3"),u.addColorStop(1,"#2f020700"),n.fillStyle=u,n.fillRect(a-c,l-c,c*2,c*2)}for(let o=0;o<38;o++){const a=55+r()*402,l=55+r()*402;n.fillStyle=o%3?"#760a13c4":"#51050bd1",n.beginPath(),n.ellipse(a,l,1+r()*6,1+r()*4,r()*3,0,Math.PI*2),n.fill()}return new Qe(t)}function Ug(i,t,e){const n=new uf(e),s=n.load("/asylum-aged-stone.webp");s.colorSpace=Te,s.wrapS=s.wrapT=ii,s.repeat.set(2,1.5),s.anisotropy=t?1:4;const r=n.load("/asylum-aged-stone.webp");r.colorSpace=Te,r.wrapS=r.wrapT=ii,r.repeat.set(7,1),r.anisotropy=t?1:4;const o=Ag(t),a=bg(t);a.repeat.set(24,24);const l=new le({map:s,color:11976373,...t?{}:{bumpMap:s,bumpScale:.14},roughness:.99,metalness:.02}),c=Wl(!1,t),u=Wl(!0,t),h=new le({map:c,color:11183254,...t?{}:{bumpMap:c,bumpScale:.12},roughness:.97}),f=new Ue({map:r,color:12962236,toneMapped:!1,side:we}),d=new le({color:6314569,roughness:.86}),g=new le({map:c,color:2701359,roughness:.65}),M=new le({color:10319943,roughness:.5,metalness:.65}),m=new le({map:u,roughness:.63,metalness:.05}),p=new le({map:s,color:11516339,...t?{}:{bumpMap:s,bumpScale:.16},roughness:.99}),x=new le({color:5795424,roughness:.88}),E=new le({color:3425085,roughness:.84,metalness:.08}),v=new le({color:1121050,roughness:.46,metalness:.58}),L=new le({color:13680007,emissive:16756313,emissiveIntensity:.8,roughness:.24}),A=new le({color:1648160,roughness:.38,metalness:.2}),_=new le({map:a,color:1516829,roughness:.95}),T=new le({map:o,color:8756364,roughness:.82,metalness:.08}),F=new le({map:o,color:8690061,roughness:.78,metalness:.09}),N=new le({color:1186584,roughness:.55,metalness:.2}),B=new le({color:11570265,emissive:7030045,emissiveIntensity:.35,metalness:.65,roughness:.4}),G=new le({color:12090171,emissive:16747566,emissiveIntensity:.8,roughness:.5}),V=new le({color:3552815,roughness:.85,transparent:!0,opacity:.84}),D=[d,g,M,m,l,h,f,p,x,E,v,L,A,_,T,F,N,B,G,V],z=[],K=[],q={joker:wg(e,t),harley:n.load("/harley-wall-mural.webp"),drip:n.load("/seriousGraffiti.webp")};Object.values(q).forEach(P=>{P.colorSpace=Te,P.anisotropy=t?1:4});const pt=[n.load("/floor-mask-clown.webp"),n.load("/floor-mask-joker.webp")];pt.forEach(P=>{P.colorSpace=Te,P.anisotropy=t?1:4});const et=[1,2,3].map(P=>n.load(`/door-clown-mask-${P}.webp`));et.forEach(P=>{P.colorSpace=Te,P.anisotropy=t?1:4});const ut=et.map(P=>new le({map:P,transparent:!0,alphaTest:.08,side:we,roughness:.8,metalness:.03,emissive:2695966,emissiveIntensity:.12})),dt=new le({color:2698023,roughness:.96});D.push(...ut,dt);const zt=Ig(t),$t=n.load("/harley-gate-portrait.webp");$t.colorSpace=Te,$t.anisotropy=t?1:4;const ot=3.5,At=4.5,Bt=n.load(ug);Bt.colorSpace=Te,Bt.anisotropy=t?1:4,Bt.repeat.y=1080/1920/((ot-.11)/(At-.11)),Bt.offset.y=1-Bt.repeat.y;const mt=Ng(t),gt={laugh:Xl("laugh",t),harley:Xl("harley",t)},Gt=new Ue({map:zt,toneMapped:!1,side:we}),Nt=new Ue({map:$t,toneMapped:!1,side:we}),Wt={laugh:new Ue({map:gt.laugh,transparent:!0,depthWrite:!1,side:we,toneMapped:!1}),harley:new Ue({map:gt.harley,transparent:!0,depthWrite:!1,side:we,toneMapped:!1})};D.push(Gt,Nt,Wt.laugh,Wt.harley);const Xt=[],lt=(P,Q,rt,j,_t,yt,Lt,qt=i)=>{const se=new si(j,_t,yt),Pt=new Qt(se,Lt);return z.push(se),Pt.position.set(P,Q,rt),Pt.receiveShadow=!t,Pt.castShadow=!t,qt.add(Pt),Pt},at=(P,Q,rt,j,_t,yt,Lt=i)=>{const qt=new Rn(j,j,_t,8),se=new Qt(qt,yt);return z.push(qt),se.position.set(P,Q,rt),Lt.add(se),se},Mt=(P,Q,rt,j=0,_t=!1)=>{j&&lt(P+j*.36,Q+.45,rt,.75,.1,.16,v),lt(P,Q,rt,.55,.78,.5,_t?V:G);for(const se of[-.31,.31])for(const Pt of[-.29,.29])lt(P+se,Q,rt+Pt,.045,.86,.045,v);lt(P,Q+.46,rt,.79,.13,.72,v);const yt=lt(P,Q-.46,rt,.72,.13,.65,v);if(_t){yt.rotation.z=j*.28;const se=lt(P+j*.17,Q-.2,rt+.33,.28,.45,.025,V);se.rotation.z=j*.32}const Lt=new ts(.57,.34,4);z.push(Lt);const qt=new Qt(Lt,v);qt.position.set(P,Q+.7,rt),qt.rotation.y=Math.PI/4,i.add(qt),at(P,Q+.91,rt,.035,.16,M)},St=Object.fromEntries(Object.entries(q).map(([P,Q])=>[P,new Ue({map:Q,color:12568245,transparent:!0,alphaTest:.04,depthWrite:!1,side:we,toneMapped:!1})]));D.push(...Object.values(St));const Ut=pt.map(P=>new Ue({map:P,color:16777215,transparent:!0,alphaTest:.06,depthWrite:!1,side:we,toneMapped:!1})),Tt=new Ue({color:461321,transparent:!0,opacity:.34,depthWrite:!1});D.push(...Ut,Tt);const te=(P,Q,rt,j,_t,yt,Lt)=>{const qt=new Fe(_t,yt);z.push(qt);const se=new Qt(qt,St[P]);se.position.set(Q,rt,j),se.rotation.y=Lt,se.renderOrder=2,i.add(se)},Ht=(P,Q,rt,j,_t,yt)=>{const Lt=new zn;Lt.position.set(Q,0,rt),Lt.rotation.y=j,i.add(Lt);const qt=new ss(1,24);z.push(qt);const se=new Qt(qt,Tt);se.rotation.x=-Math.PI/2,se.scale.set(_t*.48,yt*.48,1),se.position.y=.133,Lt.add(se);const Pt=new Fe(_t,yt);z.push(Pt);const Ie=new Qt(Pt,Ut[P]);Ie.rotation.x=-Math.PI/2,Ie.position.y=.16,Ie.renderOrder=3,Lt.add(Ie)},Rt=(P,Q,rt,j,_t,yt)=>{const Lt=new Fe(_t,yt);z.push(Lt);const qt=new Qt(Lt,P);qt.position.set(Q,rt,j),i.add(qt)},de=(P,Q,rt,j,_t,yt,Lt=0)=>{const qt=new zn;qt.position.set(P,Q,rt),qt.rotation.y=Lt===-1?Math.PI/2:Lt===1?-Math.PI/2:0,i.add(qt),lt(0,0,-.09,j+.2,_t+.2,.15,v,qt),lt(0,0,.005,j+.07,_t+.07,.05,M,qt),lt(0,0,.037,j,_t,.025,d,qt);const se=new Fe(j-.11,_t-.11),Pt=new Ue({map:yt,color:13615525,side:we,toneMapped:!1});z.push(se),D.push(Pt);const Ie=new Qt(se,Pt);return Ie.position.z=.058,qt.add(Ie),qt},he=n.load("/asylum-ivy-original.webp");he.colorSpace=Te,he.anisotropy=t?1:4;const k=ql(t),Me=ql(t),re=new Ue({map:he,transparent:!0,alphaTest:.06,depthWrite:!1,side:we,toneMapped:!1}),_e=new Ue({map:k,transparent:!0,depthWrite:!1,side:we,toneMapped:!1}),bt=new Ue({map:Me,transparent:!0,opacity:.85,depthWrite:!1,side:we,toneMapped:!1});D.push(re,_e,bt);const Ce=(P,Q,rt,j)=>{const _t=new Fe(3.35*j,5.1*j);z.push(_t);const yt=new Qt(_t,re);yt.position.set(P,Q-2.25*j,rt+.12),yt.rotation.z=P<0?-.08:.1,i.add(yt)},Ot=(P,Q,rt,j)=>{const _t=new Fe(3.35*j,5.1*j);z.push(_t);const yt=new Qt(_t,re);yt.position.set(P*8.38,Q-2.25*j,rt),yt.rotation.y=-P*Math.PI/2,yt.rotation.z=P*.09,i.add(yt)},ne=(P,Q,rt,j)=>{const _t=new Fe(2.8*j,3.3*j);z.push(_t);const yt=new Qt(_t,_e);yt.position.set(P,Q,rt+.04),yt.rotation.z=P<0?.15:-.12,i.add(yt)},C=(P,Q,rt,j,_t)=>{const yt=new ts(j,_t,8),Lt=new Qt(yt,T);z.push(yt),Lt.position.set(P,Q,rt),Lt.rotation.y=Math.PI/4,i.add(Lt)},S=(P,Q,rt,j,_t,yt)=>{const Lt=new Tr;Lt.moveTo(-j/2,0),Lt.lineTo(0,_t),Lt.lineTo(j/2,0),Lt.closePath();const qt=new va(Lt,{depth:yt,bevelEnabled:!0,bevelSegments:1,bevelSize:.12,bevelThickness:.12});z.push(qt);const se=new Qt(qt,F);se.position.set(P,Q,rt),i.add(se),lt(P,Q+.1,rt+yt+.2,j+.5,.26,.35,x)},Z=(P,Q,rt,j,_t,yt)=>{const Lt=new xa(new O(P-j/2,Q,rt),new O(P,Q+_t*2,rt),new O(P+j/2,Q,rt)),qt=new gi(Lt,18,.14,6,!1);z.push(qt),i.add(new Qt(qt,yt))},xt=(P,Q,rt,j=!1)=>{if(lt(P,Q,rt,1.22,2.22,.14,L),j){Rt(bt,P,Q,rt+.12,1.18,2.1);const _t=new Ar(.17,1);z.push(_t);const yt=new Qt(_t,d);yt.position.set(P+.1,Q+.12,rt+.31),i.add(yt)}lt(P-.67,Q,rt+.16,.18,2.46,.3,x),lt(P+.67,Q,rt+.16,.18,2.46,.3,x),lt(P,Q-1.18,rt+.17,1.56,.2,.36,x),lt(P,Q+1.2,rt+.17,1.52,.2,.34,x),lt(P,Q,rt+.2,.11,2.1,.13,v),lt(P,Q+.1,rt+.2,1.2,.1,.13,v),Z(P,Q+1.22,rt+.18,1.52,.55,x)},ft=104,Et=lt(0,-.28,-20,82,.56,ft,_),I=[-3.8,-.95,2.15];for(let P=25;P>=-17;P-=3.1)for(const Q of I)lt(Q+Math.sin(P+Q)*.2,.045,P,2.4,.09,2.55,A);const b=new si(2.4,.09,2.55),w=12,X=new Ec(b,A,w*I.length),R=new Le;for(let P=0;P<w;P++){const Q=25+(P+1)*3.1;I.forEach((rt,j)=>{R.makeTranslation(rt+Math.sin(Q+rt)*.2,.045,Q),X.setMatrixAt(P*I.length+j,R)})}X.visible=!1,i.add(X),z.push(b);const W=P=>{const Q=P?78:0;Et.position.z=-20+Q/2,Et.scale.z=1+Q/ft,a.repeat.y=24*Et.scale.z,X.visible=P},U=new Ue({color:12892308,side:we}),st=new Ue({color:8397622,side:we});D.push(U,st);const ct=lt(3.9,.14,25.2,.85,.025,1.2,U);ct.rotation.y=-.27;const it=new Qt(new Fe(.36,.36),st);z.push(it.geometry),it.rotation.set(-Math.PI/2,0,Math.PI/4-.27),it.position.set(3.9,.16,25.2),i.add(it),lt(-7.8,6,-25,8.2,12,8,p),lt(7.8,6,-25,8.2,12,8,p),lt(0,11.5,-25,7.5,5,8,p),lt(-18.5,5.5,-29,13,11,8,p),lt(18.5,5.5,-29,13,11,8,p),lt(0,17,-31,5.8,17,6,p),lt(0,25.6,-31,6.4,.8,6.5,x),C(0,29.2,-31,4.3,7.2);for(const P of[-1,1]){S(P*18.5,11,-33.3,13.4,4.8,8.7),lt(P*26.2,7.7,-29,2.7,15.4,3.6,p),lt(P*26.2,15.5,-29,3.1,.42,4,x),C(P*26.2,19,-29,2.5,6.8);for(const Q of[P*12.2,P*24.8])lt(Q,6,-24.8,.75,12,1.2,x),lt(Q,12.15,-24.8,1.05,.36,1.5,l)}for(const P of[-23.5,-20.1,-16.8,-13.5,-10.3,-7.5,7.5,10.3,13.5,16.8,20.1,23.5])xt(P,7.5,Math.abs(P)>12?-24.78:-20.79,P===10.3);for(const P of[2.2,6.7,10.8])lt(-17,P,-24.38,13.4,.2,.45,x),lt(17,P,-24.38,13.4,.2,.45,x);for(const[P,Q,rt,j]of[[-25,10.7,-24.12,1.35],[-10.6,10.5,-20.53,1.5],[12.4,10.5,-24.1,1.5],[25.7,13.9,-24.1,1.1]])Ce(P,Q,rt,j);ne(-19.7,8.8,-24.12,1.25),ne(16.2,9.1,-24.12,1.1),lt(0,21,-27.8,1.6,2.6,.16,L);const wt=new Rn(1.7,1.7,.18,48);z.push(wt);const Zt=new Qt(wt,N);Zt.rotation.x=Math.PI/2,Zt.position.set(0,20.8,-27.5),i.add(Zt);const Y=new Ri(1.72,.12,10,64);z.push(Y);const ht=new Qt(Y,B);ht.position.set(0,20.8,-27.34),i.add(ht);const Ct=Cg(t),vt=new ss(1.66,64),ie=new Ue({map:Ct,color:14208436,toneMapped:!1});z.push(vt),D.push(ie);const xe=new Qt(vt,ie);xe.position.set(0,20.8,-27.4),i.add(xe);const ye=new le({color:1315085,roughness:.5,metalness:.55}),Ve=new le({color:9181979,roughness:.5,metalness:.3});D.push(ye,Ve);const fn=(P,Q,rt,j,_t)=>{const yt=new zn;yt.position.set(0,20.8,j),i.add(yt);const Lt=lt(0,(P-rt)/2,0,Q,P+rt,.035,_t,yt);return Lt.castShadow=!1,yt},xn=fn(.88,.13,.2,-27.37,ye),nt=fn(1.36,.085,.26,-27.33,ye),Yt=fn(1.42,.03,.36,-27.29,Ve);at(0,20.8,-27.27,.09,.06,B).rotation.x=Math.PI/2;const jt=P=>{const Q=P.getSeconds(),rt=P.getMinutes()+Q/60,j=P.getHours()%12+rt/60;xn.rotation.z=-j/12*Math.PI*2,nt.rotation.z=-rt/60*Math.PI*2,Yt.rotation.z=-Q/60*Math.PI*2};jt(new Date);for(const P of[-3.4,3.4])lt(P,3.3,-20.44,.62,6.6,.7,l);lt(0,7.5,-20.4,7.4,.55,.7,x),Z(0,7.5,-20,7,2.8,l);for(const[P,Q]of[-2.15,0,2.15].entries()){const rt=P===1?11.95:11.75,j=new Rr(1,16,12);z.push(j);const _t=new Qt(j,dt);_t.scale.set(.89,1.23,.15),_t.position.set(Q,rt,-20.84),i.add(_t);const yt=new Fe(2.05,2.8,16,16),Lt=yt.attributes.position;for(let se=0;se<Lt.count;se++){const Pt=Lt.getX(se)/1.025,Ie=Lt.getY(se)/1.4;Lt.setZ(se,.23*Math.max(0,1-Pt*Pt)*(1-.35*Ie*Ie))}yt.computeVertexNormals(),z.push(yt);const qt=new Qt(yt,ut[P]);qt.position.set(Q,rt,-20.68),qt.rotation.y=(P-1)*.09,qt.castShadow=!t,i.add(qt)}const oe=[];for(const P of[-1,1]){lt(P*15.45,3.25,11,15.2,6.5,1.5,p),lt(P*15.45,6.6,11,15.7,.35,1.9,l),Ce(P*19.5,6.3,11.83,1.35),ne(P*20.8,4.8,11.86,.95),lt(P*22.8,3.6,11,1.25,7.2,2,x),lt(P*22.8,7.3,11,1.6,.45,2.3,l),lt(P*7.9,2.55,-4.75,1.5,5.1,30,p),lt(P*7.9,5.2,-4.75,1.8,.3,30.4,l);for(const rt of[3,-5,-13])lt(P*7.9,2.7,rt,1.8,5.4,1.1,x);if(lt(P*7.15,4.15,11,1.3,8.3,1.4,p),lt(P*7.15,8.55,11,1.7,.6,1.7,E),lt(P*7.15,9.25,11,1.1,.95,1.1,p),Mt(P*7.15,5.95,12.02),!t){const rt=new gr(16758108,8,15,2);rt.position.set(P*7.15,6.1,12.4),i.add(rt)}const Q=new zn;Q.position.set(P*6.5,0,11.8),i.add(Q),oe.push(Q);for(let rt=0;rt<=12;rt++){const j=-P*rt*.5,_t=5.7+(1-Math.abs(rt-6)/7)*1.2;at(j,_t/2,0,.055,_t,v,Q);const yt=new ts(.13,.45,4);z.push(yt);const Lt=new Qt(yt,v);Lt.position.set(j,_t+.1,0),Q.add(Lt)}for(const rt of[1.1,3.2,5.2])lt(-P*3,rt,0,6.1,.13,.15,v,Q)}lt(-12.15,3.4,11.79,3.5,5.35,.11,v),Rt(Gt,-12.15,3.4,11.87,3.32,5.17),lt(12.15,3.4,11.79,3.5,5.35,.11,v),Rt(Nt,12.15,3.4,11.87,3.32,5.17),Rt(Wt.laugh,-18.4,3.45,11.77,6.2,2.7),Rt(Wt.harley,16.5,3.45,11.77,8.7,3.45);const ee=new Ai([new O(-7,7.5,11.8),new O(-4,9.6,11.8),new O(0,10.6,11.8),new O(4,9.6,11.8),new O(7,7.5,11.8)]),Ne=new gi(ee,40,.16,6,!1);z.push(Ne),i.add(new Qt(Ne,v));const me=new Ai([new O(-7,6.15,11.84),new O(-4,8.25,11.84),new O(0,9.25,11.84),new O(4,8.25,11.84),new O(7,6.15,11.84)]),Jt=new gi(me,40,.12,6,!1);z.push(Jt),i.add(new Qt(Jt,v));const ue=[...ee.getPoints(32),...me.getPoints(32).reverse()],pe=new Sa(new Tr(ue.map(({x:P,y:Q})=>new It(P,Q)))),Be=new Ue({color:1514780,side:we,toneMapped:!1});z.push(pe),D.push(Be);const ze=new Qt(pe,Be);ze.position.z=11.9,i.add(ze);const vn=Rg(ee,me,e,t),vi=new Fe(bi.width,bi.height),Dn=new Ue({map:vn,transparent:!0,depthWrite:!1,side:we,toneMapped:!1});z.push(vi),D.push(Dn);const Mi=new Qt(vi,Dn);Mi.position.set(0,bi.top-bi.height/2,12.02),i.add(Mi),lt(0,.06,-62,18,.12,80,m),lt(0,11.2,-68,18.2,.45,68,h),lt(0,5.5,-102,18.2,11,.6,h),lt(0,4.45,-101.5,8.8,8.9,.22,v);const ri=(P,Q,rt,j,_t)=>{const yt=Math.abs(rt-Q),Lt=_t-j,qt=(Q+rt)/2,se=(j+_t)/2,Pt=new Fe(yt,Lt),Ie=Pt.attributes.position,Se=Pt.attributes.uv;for(let Oe=0;Oe<Se.count;Oe++){const Nn=qt+(P===-1?-1:1)*Ie.getX(Oe);Se.setXY(Oe,P===-1?(-36.5-Nn)/64:(Nn+100.5)/64,(se+Ie.getY(Oe)-.025)/9.15)}z.push(Pt);const sn=new Qt(Pt,f);sn.position.set(P*8.43,se,qt),sn.rotation.y=-P*Math.PI/2,i.add(sn)},y=[hn,Ye].map(P=>[P+je.width/2,P-je.width/2]);for(const P of[-1,1]){let Q=-36.5;for(const[rt,j]of y)ri(P,Q,rt,.025,9.175),ri(P,rt,j,je.height,9.175),Q=j;ri(P,Q,-100.5,.025,9.175)}ne(-8.4,6.25,-101.02,.82),ne(8.4,4.9,-101.02,.72),Ot(-1,11.1,-49,.82),Ot(1,11.1,-73,.76);for(let P=-37;P>=-93;P-=8){const Q=P-4===hn||P-4===Ye;for(const j of[-1,1]){if(lt(j*8,3.9,P,.55,7.8,.65,d),lt(j*8,.3,P,1.1,.6,1.1,d),lt(j*8,.8,P,.8,.4,.85,d),lt(j*8,7.7,P,1.1,.24,1.1,M),lt(j*8,7.95,P,1.3,.3,1.3,d),!Q){lt(j*8.7,4.6,P-4,.48,9.2,7.6,h),lt(j*8.4,.7,P-4,.26,1.4,7.3,g),lt(j*8.2,1.43,P-4,.28,.13,7.3,M),lt(j*8.22,.12,P-4,.35,.24,7.5,d);for(const yt of[-2.5,0,2.5])lt(j*8.2,.7,P-4+yt,.15,1.2,.1,d)}const _t=j===1&&P===-53||j===-1&&P===-69||j===1&&P===-77;if(Mt(j*7.35,6.55,P,j,_t),!t&&!_t&&(P===-37||P===-53||P===-69||P===-85)){const yt=new gr(16759670,5,12,2);yt.position.set(j*7.1,6.45,P),i.add(yt)}}const rt=new Ai([new O(-8,7.8,P),new O(-6.7,8.15,P),new O(-3,9.3,P),new O(0,10.8,P),new O(3,9.3,P),new O(6.7,8.15,P),new O(8,7.8,P)]);for(const j of[-.22,.22]){const _t=new gi(rt,36,.15,8,!1);z.push(_t);const yt=new Qt(_t,d);yt.position.z=j,i.add(yt)}lt(0,10.7,P,.58,.5,.8,M)}te("joker",-8.34,4.35,-49,5.9,4.43,Math.PI/2),te("harley",8.34,4.35,-49,5.9,4.43,-Math.PI/2),te("drip",-6.15,5.05,-101.07,3.3,4.1,0),de(8.31,4.55,-97,ot,At,Bt,1),Ht(0,-3.15,-53,-.45,2.25,2.45);const H=new Ue({map:mt,transparent:!0,depthWrite:!1,side:we,toneMapped:!1});D.push(H);for(const[P,Q,rt,j]of[[-5.2,-45,3.7,.45],[1.7,-48,4.2,-.25],[3.4,-59,3.3,-.8],[-5.25,-75,3.7,.2],[1.5,-85,4.1,-.35]]){const _t=new Fe(rt,rt*.75);z.push(_t);const yt=new Qt(_t,H);yt.rotation.set(-Math.PI/2,0,j),yt.position.set(P,.147,Q),yt.renderOrder=2,i.add(yt)}at(4.8,9.65,-59,.025,2.1,v);const tt=new Qt(new Fe(2.15,2.45),Ut[1]);z.push(tt.geometry),tt.position.set(4.8,7.55,-59),tt.rotation.set(-.14,-.25,.08),i.add(tt);for(const P of[-49,-65,-81]){const Q=P===-65,rt=at(0,10.08,P,.035,2.05,v);Q&&(rt.rotation.z=.16);const j=new Ri(1.13,.065,6,24,Q?Math.PI*1.65:Math.PI*2);z.push(j);const _t=new Qt(j,v);_t.position.set(Q?.18:0,Q?8.72:8.92,P),_t.rotation.set(Math.PI/2+(Q?.24:0),0,Q?-.2:0),i.add(_t);for(const yt of[0,Math.PI/2,Math.PI,Math.PI*1.5]){if(Q&&yt===Math.PI/2)continue;const Lt=Math.cos(yt)*1.1,qt=P+Math.sin(yt)*1.1;at(Lt,Q?8.78:8.98,qt,.17,.07,Q?d:M);const se=at(Lt,Q?8.94:9.2,qt,.075,Q?.18:.35,Q?V:G);Q&&(se.rotation.z=yt===0?.28:-.18)}if(!Q){const yt=new gr(16757612,t?7:12,20,1.8);yt.position.set(0,8.75,P),i.add(yt)}}for(const P of[-2.1,2.1])lt(P,.14,-68,.045,.025,65,M);for(const P of[-1,1]){lt(P*6.3,.95,-39,1.3,.16,3.4,g),lt(P*6.8,1.65,-39,.14,1.4,3.4,g);for(const Q of[-40.3,-37.7])lt(P*6.3,.45,Q,.9,.9,.16,v)}wi.forEach((P,Q)=>{const rt=Q===0,j=Q%2===1?-1:1,_t=Math.floor((Q-1)/2),yt=rt?-100.87:-57-_t*8-(_t>=4?8:0),Lt=new zn;Lt.position.set(rt?0:j*8.36,rt?4.65:4,yt),Lt.rotation.y=rt?0:j===-1?Math.PI/2:-Math.PI/2,i.add(Lt),lt(0,0,-.15,rt?8.4:3.9,rt?8.1:5.15,.2,v,Lt),lt(0,0,-.025,rt?7.75:3.6,rt?7.55:4.85,.06,B,Lt);const[qt,se]=rt?[6.8,7.08]:[3.42,4.67],Pt=Pg(P,Q,qt/se,t);K.push(Pt);const Ie=new Fe(qt,se),Se=new Ue({map:Pt,side:we,toneMapped:!1});z.push(Ie),D.push(Se);const sn=new Qt(Ie,Se);if(sn.position.z=.03,sn.userData.eventIndex=Q,Lt.add(sn),Xt.push(sn),lt(0,rt?3.93:2.52,.03,rt?8.55:4.1,.12,.22,x,Lt),lt(0,rt?-3.93:-2.52,.03,rt?8.55:4.1,.12,.22,x,Lt),rt){for(const Ee of[-1,1]){lt(Ee*3.87,0,.07,.16,7.85,.15,M,Lt);for(const qe of[-3.7,3.7])lt(Ee*3.87,qe,.16,.36,.36,.12,B,Lt)}lt(0,4.18,.07,4.55,.82,.18,v,Lt);const Oe=Lg();K.push(Oe);const Nn=new Fe(4.3,.7),En=new Ue({map:Oe,side:we,toneMapped:!1});z.push(Nn),D.push(En);const Un=new Qt(Nn,En);Un.position.set(0,4.18,.18),Lt.add(Un)}});const J=Dg(t);K.push(J);const $=new zn;$.position.set(6.3,4.5,-100.92),i.add($),lt(0,0,-.12,3.85,4.85,.18,v,$),lt(0,0,-.015,3.65,4.65,.08,B,$);const Ft=new Fe(3.46,4.44),Kt=new Ue({map:J,side:we,toneMapped:!1});z.push(Ft),D.push(Kt);const Dt=new Qt(Ft,Kt);Dt.position.z=.04,$.add(Dt);for(let P=0;P<48;P++){const Q=P%2?-1:1,rt=P<30?8-P*1.75:-42-(P-30)*2.8,j=Q*(P<30?5.2+P%3*.65:6.7+P%3*.25),_t=lt(j,.14,rt,.12+P%5*.055,.08+P%4*.025,.18+P%3*.08,P%4?d:p);_t.rotation.y=P*.67}if(!t)for(let P=-30;P>=-86;P-=4)for(const Q of[-6,-3,0,3,6])lt(Q,.13,P,.035,.02,3.5,E);const kt=Tg({scene:i,mobile:t,geometries:z,materials:D,box:lt,cylinder:at,oldLantern:Mt,mountMural:te,droppedMask:Ht,stainMaterial:H,mats:{iron:v,brass:M,corridorTrim:d,stone:l,lampMaterial:G,deadLamp:V}});return{leaves:oe,posterMeshes:Xt,scheduleBoard:Dt,setForeground:W,setClock:jt,wings:kt,dispose:()=>{kt.dispose(),Ct.dispose(),X.dispose(),s.dispose(),r.dispose(),o.dispose(),a.dispose(),c.dispose(),u.dispose(),Object.values(q).forEach(P=>P.dispose()),pt.forEach(P=>P.dispose()),et.forEach(P=>P.dispose()),zt.dispose(),$t.dispose(),Bt.dispose(),mt.dispose(),gt.laugh.dispose(),gt.harley.dispose(),vn.dispose(),he.dispose(),k.dispose(),Me.dispose(),K.forEach(P=>P.dispose()),z.forEach(P=>P.dispose()),D.forEach(P=>P.dispose())}}}function Og({hallView:i,hallPoster:t,wing:e,onViewChange:n,onPosterChange:s,onPosterSelect:r,onWalk:o,onWingChange:a}){const l=Fi.useRef(null),c=Fi.useRef(null),u=Fi.useRef(null),h=Fi.useRef({hallView:i,hallPoster:t,wing:e,onViewChange:n,onPosterChange:s,onPosterSelect:r,onWalk:o,onWingChange:a});h.current={hallView:i,hallPoster:t,wing:e,onViewChange:n,onPosterChange:s,onPosterSelect:r,onWalk:o,onWingChange:a};const f=Fi.useRef();return Fi.useEffect(()=>{var d;(d=f.current)==null||d.call(f,e)},[e]),Qc((d,g)=>{const M=l.current,m=M==null?void 0:M.closest(".asylum-journey"),p=m==null?void 0:m.querySelector("#hall"),x=c.current;if(!m||!p||!M||!x||matchMedia("(prefers-reduced-motion: reduce)").matches)return;const E=matchMedia("(max-width: 760px)"),v=E.matches;let L=v?kl:jo;const A=M.querySelector(".asylum-exterior-plate");let _;try{_=new cg({canvas:x,alpha:!0,antialias:!v,powerPreference:v?"low-power":"high-performance"})}catch{x.style.display="none",M.classList.add("asylum-world-no-webgl");return}_.setPixelRatio(Math.min(window.devicePixelRatio||1,v?1:1.5)),_.outputColorSpace=Te,_.toneMapping=ea,_.toneMappingExposure=v?1.72:1.42,_.shadowMap.enabled=!v,_.shadowMap.type=vs;const T=new dh;T.fog=new da(726294,.005),T.add(new hf(13229781,2702130,3));const F=new pl(13952218,4.5);F.position.set(-15,25,15),F.castShadow=!v,F.shadow.mapSize.set(1024,1024),F.shadow.camera.left=-50,F.shadow.camera.right=50,F.shadow.camera.top=50,F.shadow.camera.bottom=-50,F.shadow.camera.near=1,F.shadow.camera.far=110,F.shadow.bias=-2e-4,T.add(F);const N=new pl(16767146,2.2);N.position.set(25,11,28),T.add(N);const B=new Sn(v?49:39,1,.2,260),G=new Fc;let V=!1,D=!1;const z=Ug(T,v,G),K=new O,q=new O,pt=new O,et=new O,ut=new O,dt=new O,zt=new O,$t=new O,ot=new O,At=new O(0,1,0);let Bt=!1,mt=!0;const gt=nt=>{const Yt=nt%2===1?-1:1,jt=Math.floor((nt-1)/2),oe=-Yt*(E.matches?3.1:.7);return{x:oe,z:-55.5-jt*8-(jt>=4?8:0),yaw:-Yt*Math.atan2(8.36+Math.abs(oe),1.5)}},Gt=gt(h.current.hallPoster||1),Nt={progress:0,hallProgress:0,hallScroll:0};let Wt=0,Xt=!1;const lt=new O,at=nt=>wi.map((Yt,jt)=>jt).filter(Yt=>Yt>0&&Yt%2===(nt==="right"?0:1)),Mt=.84,St=()=>{const nt=h.current.hallView;if(nt==="ahead")return{x:0,z:-43-Nt.hallProgress*46,yaw:0};const Yt=at(nt);return gt(Yt[Math.min(Yt.length-1,Math.floor(Nt.hallProgress/(Mt/Yt.length)))])};let Ut=h.current.hallPoster;const Tt=()=>{if(h.current.hallView==="ahead")return;const nt=at(h.current.hallView),Yt=nt.reduce((jt,oe)=>Math.abs(gt(oe).z-Gt.z)<Math.abs(gt(jt).z-Gt.z)?oe:jt,nt[0]);Yt!==Ut&&(Ut=Yt,h.current.onPosterChange(Yt))},te=new mf,Ht=new It,Rt={at:"hall",active:!1,s:0,curve:null,tween:null},de=new O,he=new O,k=new O,Me=()=>Rt.active||Rt.at!=="hall",re={origin:0,keys:0,yaw:0},_e=()=>Rt.at==="rotunda"&&!Rt.active,bt=()=>re.keys-(Nt.hallScroll-re.origin)/(window.innerHeight*yg.viewportsPerTurn)*Math.PI*2,Ce=()=>{re.origin=Nt.hallScroll,re.keys=0,re.yaw=0},Ot={index:-1,pointerType:"mouse",armed:-1,x:0,y:0,inside:!1},ne=(nt,Yt)=>{var Ne;if(!_e()||Nt.progress<.98)return-1;const jt=x.getBoundingClientRect();Ht.set((nt-jt.left)/jt.width*2-1,-((Yt-jt.top)/jt.height)*2+1),te.setFromCamera(Ht,B);const oe=te.intersectObjects(z.wings.sponsorMeshes,!1)[0],ee=oe?oe.object.userData.sponsorIndex:-1;return ee>=0&&((Ne=ur[ee])!=null&&Ne.url)?ee:-1},C=()=>{Ot.index=-1,Ot.armed=-1;const nt=u.current;nt&&!nt.hidden&&(nt.hidden=!0)},S=(nt,Yt,jt)=>{const oe=u.current;if(!oe||nt<0){C();return}const ee=ur[nt];Ot.index!==nt&&(oe.querySelector("[data-name]").textContent=ee.name,oe.querySelector("[data-url]").textContent=ee.url),oe.querySelector("[data-hint]").textContent=Ot.pointerType==="touch"?"Tap again to visit":"Click to visit",Ot.index=nt,oe.hidden=!1;const Ne=M.getBoundingClientRect(),me=Yt-Ne.left,Jt=jt-Ne.top,ue=18,pe=me+ue+oe.offsetWidth>Ne.width-8?me-ue-oe.offsetWidth:me+ue,Be=Math.min(Math.max(8,Jt-oe.offsetHeight/2),Ne.height-oe.offsetHeight-8);oe.style.transform=`translate3d(${Math.max(8,pe)}px, ${Be}px, 0)`},Z=()=>{const nt=St(),Yt=new O(nt.x,4,nt.z),jt=new O(0,0,-24).applyAxisAngle(new O(0,1,0),nt.yaw);return E.matches&&h.current.hallView==="ahead"&&(jt.y=1.35),{position:Yt,look:Yt.clone().add(jt)}},xt=(nt,Yt)=>{const jt=Rt.curve,oe=Rt.s;jt.getPointAt(oe,nt);const ee=jt.getPointAt(Math.min(1,oe+.08));ee.distanceToSquared(nt)<1e-4?ee.copy(he):ee.sub(nt).setY(0).normalize().multiplyScalar(10).add(nt),Yt.copy(de).lerp(ee,dn.smoothstep(oe,0,.2)).lerp(he,dn.smoothstep(oe,.55,1))},ft=()=>{var nt;(nt=Rt.tween)==null||nt.kill(),Rt.tween=null,Rt.active=!1,Rt.curve=null,Rt.at="hall",h.current.wing!=="hall"&&h.current.onWingChange("hall")},Et=()=>{Bt||document.hidden||(_.render(T,B),V&&!D&&(D=!0,document.documentElement.dataset.envi9SceneReady="true",window.dispatchEvent(new Event("envi9-scene-ready"))))};G.onLoad=()=>{V=!0,Et()};const I=(nt,Yt=!1)=>{const jt=dn.clamp((nt-.08)/.62,0,1);A&&(A.style.opacity=String(1-jt),A.style.transform=`scale(${1+.15*jt})`),M.classList.toggle("asylum-world-interactive",nt>.98);const oe=Math.min(L.length-2,Math.max(0,L.findIndex((pe,Be)=>Be<L.length-1&&nt>=pe.at&&nt<=L[Be+1].at))),ee=L[oe],Ne=L[oe+1],me=dn.smoothstep((nt-ee.at)/(Ne.at-ee.at),0,1);pt.set(...ee.position),et.set(...Ne.position),ut.set(...ee.look),dt.set(...Ne.look),K.lerpVectors(pt,et,me),q.lerpVectors(ut,dt,me);const Jt=dn.smoothstep(nt,.72,.99);if(Jt>0&&(zt.set(Gt.x,4,Gt.z),K.lerp(zt,Jt),$t.set(0,0,-24).applyAxisAngle(At,Gt.yaw),E.matches&&h.current.hallView==="ahead"&&($t.y=1.35),ot.copy(K).add($t),q.lerp(ot,Jt)),nt<.97&&Me()&&ft(),Rt.active&&Rt.curve)xt(K,q);else if(Rt.at!=="hall"){const pe=cr[Rt.at];K.copy(pe.path[pe.path.length-1]),q.copy(pe.look),Rt.at==="rotunda"&&q.sub(K).applyAxisAngle(At,re.yaw).add(K)}if(T.fog.density=.005+.012*dn.smoothstep(Math.abs(K.x),8.6,13),k.copy(q),Xt&&Yt){const pe=lt.distanceTo(K);pe>.001&&pe<12&&h.current.onWalk(pe)}B.position.copy(K),lt.copy(K),Xt=!0,B.lookAt(q);const ue=nt>.98&&!Me();x.tabIndex=ue?0:-1,M.setAttribute("aria-hidden",ue?"false":"true"),x.setAttribute("role","button"),x.setAttribute("aria-label",`Open ${wi[h.current.hallView==="ahead"?0:h.current.hallPoster].title} event details`),Et()},b=()=>{const nt=E.matches;L=nt?kl:jo,z.setForeground(nt),B.fov=nt?49:39,B.aspect=M.clientWidth/Math.max(1,M.clientHeight),B.updateProjectionMatrix(),_.setPixelRatio(Math.min(window.devicePixelRatio||1,nt?1:1.5)),_.setSize(M.clientWidth,M.clientHeight,!1),I(Nt.progress)},w=new ResizeObserver(b);w.observe(M);const X=new IntersectionObserver(nt=>{var Yt;mt=((Yt=nt[0])==null?void 0:Yt.isIntersecting)??!1},{rootMargin:"120px"});X.observe(M),document.addEventListener("visibilitychange",Et),b();let R=-1,W=0;const U=nt=>{if(nt<W)return;W=nt+1;const Yt=new Date;if(Yt.getSeconds()===R)return;R=Yt.getSeconds(),z.setClock(Yt);const jt=M.getBoundingClientRect();Nt.progress<.7&&jt.bottom>0&&jt.top<innerHeight&&Et()};let st=0;const ct=(nt,Yt)=>{if(!(!mt||document.hidden)){if(U(nt),Me()&&nt-st>.033){st=nt,z.wings.animate(nt*1e3);const jt=M.getBoundingClientRect();!Rt.active&&jt.bottom>0&&jt.top<innerHeight&&Et()}if(Nt.progress>=.65&&!Me()){const jt=St(),oe=dn.damp(Gt.yaw,jt.yaw,6,Yt/1e3),ee=dn.damp(Gt.x,jt.x,5,Yt/1e3),Ne=dn.damp(Gt.z,jt.z,5,Yt/1e3);Math.abs(oe-Gt.yaw)+Math.abs(ee-Gt.x)+Math.abs(Ne-Gt.z)>1e-4&&(Gt.yaw=oe,Gt.x=ee,Gt.z=Ne,I(Nt.progress,performance.now()-Wt<300)),Tt()}if(_e()){const jt=bt(),oe=dn.damp(re.yaw,jt,7,Yt/1e3);Math.abs(oe-re.yaw)>5e-5&&(re.yaw=oe,I(Nt.progress),Ot.pointerType!=="touch"&&Ot.inside?S(ne(Ot.x,Ot.y),Ot.x,Ot.y):Ot.pointerType==="touch"&&C())}else Ot.index>=0&&C()}};ms.ticker.add(ct);let it=null,wt=0;const Zt=nt=>{it=Nt.progress>=.98&&!Me()&&nt.touches.length===1?{x:nt.touches[0].clientX,y:nt.touches[0].clientY}:null},Y=nt=>{if(!it||!nt.changedTouches.length)return;const Yt=nt.changedTouches[0].clientX-it.x,jt=nt.changedTouches[0].clientY-it.y;if(it=null,Math.abs(Yt)<48||Math.abs(Yt)<Math.abs(jt)*1.25)return;const oe=["left","ahead","right"],ee=oe.indexOf(h.current.hallView),Ne=oe[Math.max(0,Math.min(oe.length-1,ee+(Yt<0?1:-1)))];wt=performance.now()+450,Ne!==h.current.hallView&&h.current.onViewChange(Ne)},ht=()=>{it=null},Ct=nt=>{if(nt.defaultPrevented||nt.repeat||!["ArrowLeft","ArrowUp","ArrowRight"].includes(nt.key)||nt.altKey||nt.ctrlKey||nt.metaKey||nt.shiftKey||document.querySelector('dialog[open], [role="dialog"]'))return;if(_e()&&nt.key!=="ArrowUp"){if(nt.target instanceof Element&&nt.target.closest('input, textarea, select, [contenteditable="true"]'))return;nt.preventDefault(),re.keys+=nt.key==="ArrowLeft"?Math.PI/6:-Math.PI/6;return}if(nt.key==="ArrowUp"&&nt.target!==x||nt.target instanceof Element&&nt.target.closest('input, textarea, select, [contenteditable="true"]'))return;const Yt=p.getBoundingClientRect(),jt=window.innerHeight/2;Nt.progress<.98||Me()||Yt.top>jt||Yt.bottom<=jt||(nt.preventDefault(),h.current.onViewChange(nt.key==="ArrowLeft"?"left":nt.key==="ArrowRight"?"right":"ahead"))},vt=nt=>{Ot.pointerType=nt.pointerType||"mouse",Ot.x=nt.clientX,Ot.y=nt.clientY,Ot.inside=!0,nt.type==="pointermove"&&Ot.pointerType!=="touch"&&S(ne(nt.clientX,nt.clientY),nt.clientX,nt.clientY)},ie=()=>{Ot.inside=!1,Ot.pointerType!=="touch"&&C()},xe=nt=>{const Yt=ne(nt.clientX,nt.clientY);if(Yt<0){C();return}if(Ot.pointerType==="touch"&&Ot.armed!==Yt){S(Yt,nt.clientX,nt.clientY),Ot.armed=Yt;return}C(),window.open(ur[Yt].url,"_blank","noopener,noreferrer")},ye=nt=>{var oe;if(_e()&&Nt.progress>=.98){xe(nt);return}if(Nt.progress<.98||Me()||performance.now()<wt)return;const Yt=x.getBoundingClientRect();Ht.set((nt.clientX-Yt.left)/Yt.width*2-1,-((nt.clientY-Yt.top)/Yt.height)*2+1),te.setFromCamera(Ht,B);const jt=te.intersectObjects([...z.posterMeshes,z.scheduleBoard],!1)[0];(jt==null?void 0:jt.object)===z.scheduleBoard?(oe=document.querySelector(".hall-schedule-link"))==null||oe.click():jt&&h.current.onPosterSelect(wi[jt.object.userData.eventIndex])},Ve=nt=>{Nt.progress>.98&&!Me()&&(nt.key==="Enter"||nt.key===" ")&&(nt.preventDefault(),h.current.onPosterSelect(wi[h.current.hallView==="ahead"?0:h.current.hallPoster]))};x.addEventListener("click",ye),x.addEventListener("pointerdown",vt),x.addEventListener("pointermove",vt),x.addEventListener("pointerleave",ie),x.addEventListener("keydown",Ve),x.addEventListener("touchstart",Zt,{passive:!0}),x.addEventListener("touchend",Y,{passive:!0}),x.addEventListener("touchcancel",ht,{passive:!0}),window.addEventListener("keydown",Ct),ms.timeline({scrollTrigger:{trigger:m,start:"top top",endTrigger:p,end:"top top",scrub:1,invalidateOnRefresh:!0,onUpdate:()=>{Wt=performance.now()}},onUpdate:()=>{I(Nt.progress,performance.now()-Wt<300)}}).to(Nt,{progress:1,duration:1,ease:"none"},0).to(z.leaves[0].rotation,{y:-1.05,duration:.24,ease:"power2.inOut"},.21).to(z.leaves[1].rotation,{y:1.05,duration:.24,ease:"power2.inOut"},.21),Yl.create({trigger:p,start:"top top",end:"bottom bottom",invalidateOnRefresh:!0,onUpdate:nt=>{Wt=performance.now(),Nt.hallProgress=nt.progress,Nt.hallScroll=nt.scroll(),Tt(),I(Nt.progress,!0)}}),I(0);const xn=nt=>{var oe;if(nt===Rt.at)return;if(nt!=="hall"&&Nt.progress<.98){h.current.onWingChange("hall");return}(oe=Rt.tween)==null||oe.kill();const Yt=[B.position.clone()];if(Rt.at!=="hall"&&Yt.push(...cr[Rt.at].path.slice(0,-1).reverse()),nt==="hall"){const ee=Z();Yt.push(ee.position),he.copy(ee.look)}else Yt.push(...cr[nt].path),he.copy(cr[nt].look),z.wings.setActive(nt),nt==="rotunda"&&Ce();const jt=Yt.filter((ee,Ne)=>Ne===0||ee.distanceTo(Yt[Ne-1])>.3);jt.length<2&&jt.push(jt[0].clone().add(new O(0,0,-.01))),de.copy(k),Rt.curve=new Ai(jt,!1,"centripetal"),Rt.active=!0,Rt.at=nt,Rt.s=0,Rt.tween=ms.to(Rt,{s:1,duration:dn.clamp(Rt.curve.getLength()/9,1.4,4.5),ease:"power1.inOut",onUpdate:()=>{z.wings.animate(performance.now()),I(Nt.progress,!0)},onComplete:()=>{Rt.active=!1,Rt.curve=null,Rt.tween=null,Rt.at==="rotunda"&&Ce(),I(Nt.progress)}})};return f.current=g?g(xn):xn,()=>{var nt;f.current=void 0,(nt=Rt.tween)==null||nt.kill(),Bt=!0,w.disconnect(),X.disconnect(),ms.ticker.remove(ct),x.removeEventListener("click",ye),x.removeEventListener("pointerdown",vt),x.removeEventListener("pointermove",vt),x.removeEventListener("pointerleave",ie),x.removeEventListener("keydown",Ve),x.removeEventListener("touchstart",Zt),x.removeEventListener("touchend",Y),x.removeEventListener("touchcancel",ht),window.removeEventListener("keydown",Ct),document.removeEventListener("visibilitychange",Et),z.dispose(),_.dispose()}},{scope:l}),Fn.jsxs("div",{className:"asylum-world",ref:l,"aria-hidden":"true",children:[Fn.jsx("div",{className:"asylum-exterior-plate"}),Fn.jsx("canvas",{ref:c,className:"asylum-canvas",role:"button",tabIndex:-1,"aria-label":"Open wall poster details"}),Fn.jsx("div",{className:"asylum-world-vignette"}),Fn.jsxs("div",{ref:u,className:"sponsor-hover-card",hidden:!0,children:[Fn.jsx("span",{className:"sponsor-hover-kicker",children:"ENVI 9 sponsor"}),Fn.jsx("strong",{"data-name":!0}),Fn.jsx("span",{className:"sponsor-hover-note",children:"This will redirect to the sponsor site:"}),Fn.jsx("span",{className:"sponsor-hover-url","data-url":!0}),Fn.jsx("span",{className:"sponsor-hover-hint","data-hint":!0})]})]})}export{Og as AsylumScene};
