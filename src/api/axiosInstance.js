import axios from "axios";

    const axiosInstance = axios.create({
        baseURL: "/api",
        timeout: 10000,

    });
    // axiosInstance.interceptors.request.use(
    //     (config) => {
    //         console.log(config);
    //         return config;
    //     }
    // )

export default axiosInstance;