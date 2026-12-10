import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../components/api";
import {jwtDecode} from "jwt-decode"
import SakuraEffect from "../components/SakuraEffect";

function Login(){
    const navigate=useNavigate();
    const[formdata,setformdata]=useState({
    username:"",
    password:"",
    email:""
  })

  function handle(e){
    setformdata({
      ...formdata,
      [e.target.name]:e.target.value
    });
  }

  async function print(e) {
    e.preventDefault();
    try {
      const response = await API.post("/api/auth/login", {
        name: formdata.username,
        email: formdata.email,
        password: formdata.password
      });
      if (response.data.success === true) {
        localStorage.setItem("token",response.data.token)
        const decode=jwtDecode(response.data.token)
        if(decode.role==="admin"){
          alert("Login successful");
          navigate("/admin/Adashboard", {
            state: response.data.user
        });
        }else{
          alert("Login successful");
          navigate("dashboard")
        }
      }
    } catch (error) {
      alert(error.response?.data?.message || "Login failed");
      console.log(error.response?.data);
    }
  }

    return(
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-[#F5E6D3] via-[#F2CDBB] to-[#E8B6A1] px-4 py-10">
        <SakuraEffect />
        <form onSubmit={print} className="w-full max-w-md bg-white/15 backdrop-blur-xl border border-white/25 shadow-2xl rounded-4xl p-8 space-y-5 flex flex-col items-center "> 
        <h1 className="font-bold text-3xl py-4">LOGIN</h1>
        
        <input type="text" placeholder="Enter the name: " required value={formdata.username} name="username" onChange={handle} className="w-72 px-4 py-3 bg-white/20 backdrop-blur-md border border-white/40 rounded-3xl shadow-lg text-[#5B4636] placeholder-[#8B7565] "/><br></br>
        <input type="email" placeholder="Enter the email: " required value={formdata.email} name="email" onChange={handle} className="w-72 px-4 py-3 bg-white/20 backdrop-blur-md border border-white/40 rounded-3xl shadow-lg text-[#5B4636] placeholder-[#8B7565] "/><br></br>
        
        <input type="password" placeholder="Enter the pass: " required value={formdata.password} name="password" onChange={handle} className="w-72 px-4 py-3 bg-white/20 backdrop-blur-md border border-white/40 rounded-3xl shadow-lg text-[#5B4636] placeholder-[#8B7565] "/><br></br>
        <button type="submit" className="w-25 py-3 bg-white/30 backdrop-blur-md border border-white/50 rounded-3xl text-[#5B4636] font-semibold shadow-lg">SUBMIT</button>
        </form>
      </div>
    );
}
export default Login;