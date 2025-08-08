



export const metaConnectUrl_1 = `https://www.facebook.com/v21.0/dialog/oauth?app_id=${import.meta.env.VITE_REACT_APP_APP_ID}&redirect_uri=${import.meta.env.VITE_REACT_APP_FRONT_END_BASE_URL}/integration&config_id=${import.meta.env.VITE_REACT_APP_CONFIG_ID}&response_type=code&override_default_response_type=True`



export const metaConnectUrl_2 = (shortLivedToken) => `https://graph.facebook.com/v21.0/oauth/access_token?client_id=${import.meta.env.VITE_REACT_APP_APP_ID}&redirect_uri=${import.meta.env.VITE_REACT_APP_FRONT_END_BASE_URL}/integration&client_secret=${import.meta.env.VITE_REACT_APP_CLIENT_SECRET}&code=${shortLivedToken}`

