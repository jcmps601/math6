// Project the eight corners of a conservative world-space box. Camera has no roll or yaw.
function coverage(camera,x,z,radius,height){
 const dx=x-camera.x,dz=camera.z-z
 let left=1,right=0,top=1,bottom=0
 for(let j=0;j<4;j++){
   const forward=dz+(j&1?radius:-radius)
   const vertical=camera.y-(j&2?height:0)
   const depth=Math.max(.1,forward*camera.cos+vertical*camera.sin)
   const scale=camera.focus/depth
   const row=.5+(vertical*camera.cos-forward*camera.sin)*scale
   left=Math.min(left,.5+(dx-radius)*scale/camera.aspect)
   right=Math.max(right,.5+(dx+radius)*scale/camera.aspect)
   top=Math.min(top,row);bottom=Math.max(bottom,row)
 }
 const area=Math.max(0,Math.min(1,right)-Math.max(0,left))*Math.max(0,Math.min(1,bottom)-Math.max(0,top))
 const crosses=z+radius>=camera.playerZ-.65&&left<.56&&right>.44&&bottom>camera.playerTop&&top<camera.playerBottom
 return {area,crosses,fade:crosses||area>.119}
}
function cameraMetrics(x,y,z,lookY,lookZ,aspect,fov,playerZ){
 const pitch=Math.atan2(y-lookY,z-lookZ)
 const camera={x,y,z,sin:Math.sin(pitch),cos:Math.cos(pitch),focus:.5/Math.tan(fov*Math.PI/360),aspect,playerZ}
 function row(h){return .5+((y-h)*camera.cos-(z-playerZ)*camera.sin)*camera.focus/((z-playerZ)*camera.cos+(y-h)*camera.sin)}
 camera.playerTop=row(2.75);camera.playerBottom=row(-.2)
 return camera
}
function monsterBounds(camera,enemy){
 const boss=enemy.k===2,heavy=enemy.k===1||boss
 let scale=boss?(enemy.id?2.53:2.85):enemy.elite?2.05:heavy?1.63:enemy.k===4?1.12:1.42
 const radius=heavy?2.06:1.24,height=boss?3.2:heavy?2.9:2.35
 let bounds=coverage(camera,enemy.x,enemy.z,radius*scale,height*scale)
 // Keep the king fully framed in front, then switch to translucency when close.
 if(boss&&!bounds.crosses&&bounds.area>.119){
   for(let i=0;i<6&&bounds.area>.119;i++){
     scale*=.92
     bounds=coverage(camera,enemy.x,enemy.z,radius*scale,height*scale)
   }
 }
 bounds.scale=scale
 return bounds
}
if(typeof module!=='undefined')module.exports={monsterBounds,coverage,cameraMetrics}

