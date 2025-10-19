import { Scene, UserProfile } from '../types';

// FIX: Declare gapi and google to inform TypeScript that they are global variables.
declare const gapi: any;
declare const google: any;

// IMPORTANT: Replace with your own credentials from Google Cloud Console
const CLIENT_ID = 'YOUR_CLIENT_ID.apps.googleusercontent.com'; 
const API_KEY = 'YOUR_API_KEY';

const DISCOVERY_DOC = 'https://www.googleapis.com/discovery/v1/apis/drive/v3/rest';
const SCOPES = 'https://www.googleapis.com/auth/drive.appdata';
const SAVE_FILE_NAME = 'gemini-adventure-save.json';

let tokenClient: google.accounts.oauth2.TokenClient;
let gapiInited = false;
let gisInited = false;

// --- INITIALIZATION ---

export function initGapiClient(callback: () => void) {
    gapi.load('client', async () => {
        await gapi.client.init({
            apiKey: API_KEY,
            discoveryDocs: [DISCOVERY_DOC],
        });
        gapiInited = true;
        callback();
    });
}

export function initGisClient(updateSigninStatus: (isSignedIn: boolean) => void) {
    tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: CLIENT_ID,
        scope: SCOPES,
        callback: async (resp) => {
            if (resp.error !== undefined) {
                throw (resp);
            }
            // GIS has automatically updated gapi.client with the new token.
            updateSigninStatus(true);
        },
    });
    gisInited = true;
}

// --- AUTHENTICATION ---

export function handleAuthClick() {
    if (gapi.client.getToken() === null) {
        tokenClient.requestAccessToken({prompt: 'consent'});
    } else {
        tokenClient.requestAccessToken({prompt: ''});
    }
}

export function handleSignoutClick() {
    const token = gapi.client.getToken();
    if (token !== null) {
        google.accounts.oauth2.revoke(token.access_token, () => {});
        gapi.client.setToken(null);
        // We need to manually update state since there's no automatic callback for sign-out
        window.location.reload(); // Simple way to reset state
    }
}

// --- DRIVE API ---

async function getSaveFileId(): Promise<string | null> {
    if (!gapiInited || !gisInited || !gapi.client.getToken()) {
        return null;
    }
    try {
        const response = await gapi.client.drive.files.list({
            spaces: 'appDataFolder',
            fields: 'files(id, name)',
            pageSize: 10,
        });
        const files = response.result.files;
        if (files && files.length > 0) {
            const savedFile = files.find(file => file.name === SAVE_FILE_NAME);
            return savedFile?.id ?? null;
        }
        return null;
    } catch (err) {
        console.error("Error listing files:", err);
        return null;
    }
}

export async function saveGameToDrive(scenes: Scene[]): Promise<void> {
    if (!gapiInited || !gisInited || !gapi.client.getToken()) {
        throw new Error('Google API not ready for save.');
    }

    const fileId = await getSaveFileId();
    const content = JSON.stringify(scenes);
    const blob = new Blob([content], {type: 'application/json'});
    
    const formData = new FormData();
    // FIX: Add type annotation for metadata to allow for the optional 'parents' property.
    const metadata: { name: string; mimeType: string; parents?: string[] } = {
        name: SAVE_FILE_NAME,
        mimeType: 'application/json',
    };

    if (fileId) { // Update existing file
        formData.append('metadata', new Blob([JSON.stringify({ mimeType: 'application/json' })], { type: 'application/json' }));
        formData.append('file', blob);

        await gapi.client.request({
            path: `/upload/drive/v3/files/${fileId}`,
            method: 'PATCH',
            params: { uploadType: 'multipart' },
            body: formData,
        });
    } else { // Create new file
        metadata.parents = ['appDataFolder'];
        formData.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
        formData.append('file', blob);

        await gapi.client.request({
            path: '/upload/drive/v3/files',
            method: 'POST',
            params: { uploadType: 'multipart' },
            body: formData,
        });
    }
}

export async function loadGameFromDrive(): Promise<Scene[] | null> {
    const fileId = await getSaveFileId();
    if (!fileId) {
        return null;
    }

    try {
        const response = await gapi.client.drive.files.get({
            fileId: fileId,
            alt: 'media',
        });
        return JSON.parse(response.body) as Scene[];
    } catch (err) {
        console.error("Error loading file:", err);
        return null;
    }
}