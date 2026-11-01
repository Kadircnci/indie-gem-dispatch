import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {House,Newspaper,Monitor,Gem,Play,BookOpen,Plus,Gamepad2,ArrowUpRight,ArrowRight,ArrowLeft,ArrowUp,Menu,Search,Mail,Info,ShieldCheck,Sun,Moon,Link,Share2,ChevronDown} from 'lucide-react';
const icons={home:House,news:Newspaper,pc:Monitor,gem:Gem,play:Play,guides:BookOpen,plus:Plus,games:Gamepad2,external:ArrowUpRight,right:ArrowRight,left:ArrowLeft,up:ArrowUp,menu:Menu,search:Search,mail:Mail,about:Info,policy:ShieldCheck,sun:Sun,moon:Moon,link:Link,share:Share2,down:ChevronDown};
const cache=new Map();
export function icon(name){if(!cache.has(name))cache.set(name,renderToStaticMarkup(createElement(icons[name],{className:'ui-icon','aria-hidden':true,focusable:false,width:20,height:20,strokeWidth:1.7})));return cache.get(name);}
export function decorateIcons(html){for(const [character,name] of [['↗','external'],['→','right'],['←','left'],['↑','up'],['☰','menu']])html=html.replaceAll(character,icon(name));return html;}
