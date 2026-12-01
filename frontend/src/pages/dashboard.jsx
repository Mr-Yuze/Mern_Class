import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import API from "../components/api";


function Dashboard(){
    const location=useLocation();
    const[userdata,setUserdata]=useState("");
    function displaydata(){
        setUserdata(location.state);
        console.log(userdata)
    }
    useEffect(()=>{
        setUserdata(location.state)
        console.log(userdata)
    },)
    const [val,setVal]=useState(0)

    const checkendpoint = async()=>{
        const response = await API.get("/api/get")
        console.log(response.data);
    }
    return(
        <div>
            dashboard
            <button onClick={()=>setVal(val+1)}>BUTTON</button>

        </div>
    )
}
export default Dashboard;