import axios from "axios";

    const axiosInstance = axios.create({
        baseURL: "/api",
        timeout: 10000,

    });

    let authToken = null ;

    export const setAuthToken = (token) => {
        authToken = token ;
    }

    axiosInstance.interceptors.request.use(
        (config) => {
            if (authToken && !config.headers.has("Authorization")) {
                config.headers["authorization"] = `Bearer ${authToken} `;
            }

            return config;
        }
    )



export default axiosInstance;