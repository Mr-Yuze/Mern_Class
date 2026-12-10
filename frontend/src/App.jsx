import { BrowserRouter, Routes, Route } from "react-router-dom";
import Aboutus from "./pages/aboutus";
import Task from "./pages/task";
import Project from "./pages/project";
import Login from "./pages/login";
import Team from "./pages/team";
import Clients from "./pages/clients";
import Dashboard from "./pages/dashboard";
import Calender from "./pages/calender";
import Settings from "./pages/settings";
import Register from "./pages/register";
import Admin from "./pages/admin/adminlayout";
import Adashboard from "./pages/admin/Adashboard";
import Details from "./pages/admin/userdetails";


function App(){
  return(
    <BrowserRouter>
    <Routes>
      <Route path ="/" element={<Login/>}/>
      <Route path ="/Aboutus" element={<Aboutus/>}/>
      <Route path ="/Task" element={<Task/>}/>
      <Route path ="/Team" element={<Team/>}/>
      <Route path ="/Project" element={<Project/>}/>
      <Route path ="/Clients" element={<Clients/>}/>
      <Route path ="/Dashboard" element={<Dashboard/>}/>
      <Route path ="/Calender" element={<Calender/>}/>
      <Route path ="/Settings" element={<Settings/>}/>
      <Route path ="/Register" element={<Register/>}/>
      <Route path= "/admin" element={<Admin/>}>
        <Route path="Adashboard" element={<Adashboard/>}/>
        <Route path="settings" element={<Settings/>}/>
        <Route path="userdetails" element={<Details/>}/>
      </Route>
    </Routes>
    </BrowserRouter>

    
  )
}

export default App;