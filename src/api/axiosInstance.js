import axios from "axios";

    const axiosInstance = axios.create({
        baseURL: "/api",
        timeout: 10000,

    });



    axiosInstance.interceptors.request.use(
        (config) => {
            if (!config.headers.has("Authorization")) {
                // config.headers["authorization"] = `Bearer ${authToken} `;
            }

            return config;
        }
    )



export default axiosInstance;