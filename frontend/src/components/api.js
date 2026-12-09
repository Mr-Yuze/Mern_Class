import axios from "axios"

const API = axios.create({
    baseURL:"https://mern-class-b5he.vercel.app"
})

export default API