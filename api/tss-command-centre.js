import {OAuth2Client} from 'google-auth-library';
import {makeHandler} from '../lib/tssCommandCentre.mjs';
export default makeHandler({verifyToken:token=>new OAuth2Client().getTokenInfo(token)});
