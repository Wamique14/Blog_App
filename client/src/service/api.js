import axios from 'axios';

import { API_NOTIFICATION_MESSAGES, SERVICE_URLS } from '../constants/config';
import { getAccessToken, getType } from '../utils/common-utils';

const API_URL = 'http://localhost:8000';

// ✅ Create axios instance (NO default Content-Type)
const axiosInstance = axios.create({
    baseURL: API_URL,
    timeout: 10000
});

// ✅ Request Interceptor
axiosInstance.interceptors.request.use(
    function (config) {

        // 🔐 Attach params or query safely
        if (config.TYPE?.params) {
            config.params = config.TYPE.params;
        } else if (config.TYPE?.query) {
            config.url = config.url + '/' + config.TYPE.query;
        }

        // 🔥 IMPORTANT: Let Axios handle FormData automatically
        if (config.data instanceof FormData) {
            delete config.headers['Content-Type'];
        } else {
            config.headers['Content-Type'] = 'application/json';
        }

        return config;
    },
    function (error) {
        return Promise.reject(ProcessError(error));
    }
);

// ✅ Response Interceptor
axiosInstance.interceptors.response.use(
    function (response) {
        return processResponse(response);
    },
    function (error) {
        return Promise.reject(ProcessError(error));
    }
);

// ✅ Success handler
const processResponse = (response) => {
    if (response?.status === 200) {
        return { isSuccess: true, data: response.data };
    } else {
        return {
            isFailure: true,
            status: response?.status,
            msg: response?.msg,
            code: response?.code
        };
    }
};

// ❌ Error handler
const ProcessError = (error) => {

    if (error.response) {

        if (error.response?.status === 403) {
            sessionStorage.clear();
        }

        console.log("ERROR IN RESPONSE:", error.response);

        return {
            isError: true,
            msg: API_NOTIFICATION_MESSAGES.responseFailure,
            code: error.response.status
        };

    } else if (error.request) {

        console.log("NO RESPONSE RECEIVED:", error.request);

        return {
            isError: true,
            msg: API_NOTIFICATION_MESSAGES.requestFailure,
            code: ""
        };

    } else {

        console.log("REQUEST SETUP ERROR:", error.message);

        return {
            isError: true,
            msg: API_NOTIFICATION_MESSAGES.networkError,
            code: ""
        };
    }
};

// ✅ Dynamic API Builder
const API = {};

for (const [key, value] of Object.entries(SERVICE_URLS)) {

    API[key] = (body, showUploadProgress, showDownloadProgress) =>
        axiosInstance({
            method: value.method,
            url: value.url,
            data: value.method === 'DELETE' ? '' : body,
            responseType: value.responseType,

            headers: {
                authorization: getAccessToken(),
                ...(body instanceof FormData
                    ? {} // ✅ Let browser handle multipart
                    : { "Content-Type": "application/json" }
                )
            },

            TYPE: getType(value, body),

            // 📊 Upload progress
            onUploadProgress: function (progressEvent) {
                if (showUploadProgress) {
                    let percentCompleted = Math.round(
                        (progressEvent.loaded * 100) / progressEvent.total
                    );
                    showUploadProgress(percentCompleted);
                }
            },

            // 📊 Download progress
            onDownloadProgress: function (progressEvent) {
                if (showDownloadProgress) {
                    let percentCompleted = Math.round(
                        (progressEvent.loaded * 100) / progressEvent.total
                    );
                    showDownloadProgress(percentCompleted);
                }
            }
        });
}

export { API };