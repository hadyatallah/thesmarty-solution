import {OAuth2Client} from 'google-auth-library';
import {makeDirectoryHandler} from '../lib/tssCompanyDirectory.mjs';
export default makeDirectoryHandler({verifyToken:token=>new OAuth2Client().getTokenInfo(token)});
