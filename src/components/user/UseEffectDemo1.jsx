import React, { useEffect, useState } from 'react'

export const UseEffectDemo1 = () => {
    const [count,setcount]=useState(0)
    useEffect(()=>{
        console.log("use effect called....");
        
    },[count])
    // useEffect(()=>{
    //     console.log("use effect calling!!!");
        
    // },[])
  return (
    <div style={{textAlign:"center"}}>
        <h1>USE EFFECT</h1>
        <button onClick={()=>{setcount(count+1)}}>INCREMENT</button>
    </div>
  )
}
