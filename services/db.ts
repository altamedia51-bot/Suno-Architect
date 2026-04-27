import { collection, doc, setDoc, getDocs, query, orderBy, serverTimestamp, deleteDoc, where } from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from './firebase';

export interface SavedPrompt {
  id: string;
  userId: string;
  title: string;
  lyrics: string;
  styleTags: string;
  prompt: string;
  createdAt: any;
  updatedAt: any;
}

export const savePromptToFirebase = async (data: Omit<SavedPrompt, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => {
  if (!auth.currentUser) throw new Error("User must be logged in to save prompt.");
  
  const promptId = crypto.randomUUID();
  const docRef = doc(db, 'prompts', promptId);
  const now = serverTimestamp();

  try {
    await setDoc(docRef, {
      ...data,
      userId: auth.currentUser.uid,
      createdAt: now,
      updatedAt: now,
    });
    return promptId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `prompts/${promptId}`);
  }
};

export const getSavedPrompts = async (): Promise<SavedPrompt[]> => {
  if (!auth.currentUser) return [];
  
  const q = query(
    collection(db, 'prompts'),
    where('userId', '==', auth.currentUser.uid)
    // Can't orderBy createdAt unless composite index is manually created, so leaving it simple.
  );

  try {
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as SavedPrompt[];
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'prompts');
    return [];
  }
};

export const deleteSavedPrompt = async (id: string) => {
  const docRef = doc(db, 'prompts', id);
  try {
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `prompts/${id}`);
  }
};
