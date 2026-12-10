import { useEffect } from "react";
import API from "../../components/api";
import { useState } from "react";

function Details() {
  const [userdata, setUserdata] = useState([]);
  const token = localStorage.getItem("token");

  const getdata = async () => {
    try {
      console.log(token);
      const response = await API.get("/api/users/getusers", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.data.success === true) {
        setUserdata(response.data.data);
      } else {
        console.log(response.data.message);
      }
    } catch (error) {
      console.error(error.response.data);
    }
  };
  useEffect(() => {
    getdata();
  }, []);
  const handledelete = async (userID) => {
    try {
      const response = await API.delete(`/api/user/delete/${userID}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.data.success === true) {
        alert("User deleted");
        getdata();
      } else {
        console.log(response.data);
      }
    } catch (error) {
      console.log(error.response.data);
    }
  };
  return (
    <>
      {userdata.length > 0 ? (
        <div className="p-6 bg-white/25 backdrop-blur-xl border border-white/45 rounded-3xl shadow-lg overflow-x-auto">
          <h1 className="text-2xl font-bold mb-4">User Details</h1>
          <table className="w-full bg-white/50 rounded-2xl overflow-hidden border border-white/60">
            <thead className="border-b border-[#5B4636]/15 bg-white/50">
              <tr>
                <th className="border-r border-[#5B4636]/15 p-2.5 text-left">S.no</th>
                <th className="border-r border-[#5B4636]/15 p-2.5 text-left">user id</th>
                <th className="border-r border-[#5B4636]/15 p-2.5 text-left">name</th>
                <th className="border-r border-[#5B4636]/15 p-2.5 text-left">email</th>
                <th className="border-r border-[#5B4636]/15 p-2.5 text-left">age</th>
                <th className="p-2.5 text-left">Delete</th>
              </tr>
            </thead>
            <tbody>
              {userdata.map((user, index) => (
                <tr key={user._id} className="border-b border-[#5B4636]/10">
                  <td className="border-r border-[#5B4636]/10 pl-3 p-2">{index + 1}</td>
                  <td className="border-r border-[#5B4636]/10 pl-3 p-2 font-mono text-xs">{user._id}</td>
                  <td className="border-r border-[#5B4636]/10 pl-3 p-2">{user.name}</td>
                  <td className="border-r border-[#5B4636]/10 pl-3 p-2">{user.email}</td>
                  <td className="border-r border-[#5B4636]/10 pl-3 p-2">{user.age}</td>
                  <td className="p-2">
                    <button
                      onClick={() => handledelete(user._id)}
                      className="px-3 py-1 rounded-xl bg-red-500/15 border border-red-500/30 text-red-900 font-semibold text-xs hover:bg-red-500/25 transition cursor-pointer"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="p-6 bg-white/25 backdrop-blur-xl border border-white/45 rounded-3xl shadow-lg">
          No user data to display
        </div>
      )}
    </>
  );
}

export default Details;