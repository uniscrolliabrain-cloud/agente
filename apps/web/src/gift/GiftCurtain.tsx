// REGALO_V1 - tres segundos: el regalo se abre y pasa el trineo. Después, LAIA llama.
import { useEffect } from "react";
import { txt } from "../i18n";
import noel from "./navidad/papa-noel.webp";
import tree from "./navidad/arbol.webp";
import box from "./navidad/regalo.webp";
import deer from "./navidad/reno.webp";
import sled from "./navidad/trineo.webp";
import Snow from "./Snow";
import { setGiftStage } from "./stage";
import "./gift.css";

const PLAY_MS = 3000, GIVE_UP_MS = 15_000;
/** Se cargan mientras escribe su contraseña, para que salgan a tiempo. */
export const preload = () => { for (const src of [noel, tree, box, deer, sled]) new Image().src = src; };

export default function GiftCurtain() {
  useEffect(() => {
    const ready = window.setTimeout(() => setGiftStage("ready"), PLAY_MS), leave = window.setTimeout(() => setGiftStage(null), GIVE_UP_MS);
    return () => { window.clearTimeout(ready); window.clearTimeout(leave); };
  }, []);
  return (
    <div className="gift gift-curtain" role="status">
      <Snow />
      <div className="gift-sleigh" aria-hidden="true">
        <img src={deer} alt="" /><img src={deer} alt="" />
        <span><img src={sled} alt="" /><img src={noel} alt="" /><img src={box} alt="" /></span>
      </div>
      <div className="gift-box" aria-hidden="true"><i /><i /><img src={box} alt="" /></div>
      <h1>{txt("Tu papá tiene un regalo para ti")}</h1>
      <img className="gift-tree" src={tree} alt="" /><img className="gift-noel" src={noel} alt="" />
    </div>
  );
}
