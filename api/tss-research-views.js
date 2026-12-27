import {OAuth2Client} from 'google-auth-library';
import {makeResearchHandler} from '../lib/tssResearchViews.mjs';
export default makeResearchHandler({verifyToken:token=>new OAuth2Client().getTokenInfo(token)});
