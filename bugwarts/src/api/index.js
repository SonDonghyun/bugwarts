import axios from 'axios';

const getResponseData = (res) => res.data.data;

axios.defaults.baseURL = import.meta.env.VITE_REACT_APP_SPRING_BASE_URL;

//1.
