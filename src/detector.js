import {GestureRecognizer} from '@mediapipe/tasks-vision';
// Both execution paths produce the same compact packet. Never send video out of this page.
self.loadLocalHands=async function({loader,wasm,model}){
 const recognizer=await GestureRecognizer.createFromOptions({wasmLoaderPath:loader,wasmBinaryPath:wasm},{
  baseOptions:{modelAssetBuffer:model,delegate:'CPU'},numHands:1,runningMode:'VIDEO',
  minHandDetectionConfidence:.58,minHandPresenceConfidence:.57,minTrackingConfidence:.55
 });
 return {close(){recognizer.close();},run(image,stamp){
  const res=recognizer.recognizeForVideo(image,stamp);
  return {points:res.landmarks[0]||null,world:res.worldLandmarks[0]||null,label:res.gestures[0]?.[0]||null};
 }};
};
if(typeof document==='undefined'){
 let hand;
 self.onmessage=async e=>{const {image,stamp}=e.data;
  try{if(!image){hand=await self.loadLocalHands(e.data);self.postMessage({ready:true});return;}
   self.postMessage(hand.run(image,stamp));
  }catch(ex){self.postMessage({error:String(ex.message||'识别异常')});}
  finally{image?.close();}
 };
}
