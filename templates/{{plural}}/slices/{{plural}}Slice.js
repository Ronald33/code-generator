import { createSlice } from '@reduxjs/toolkit'
import {{Singular}}Service from '../services/{{singular}}Service'
import Helpers from '@/utils/Helpers'

const SLICE_NAME = '{{plural}}'

/* =======================
   Thunks
======================= */
export const fetch{{Plural}} = Helpers.api.createAppThunk(SLICE_NAME + '/fetchAll', (arg) => {{Singular}}Service.fetch(arg));
export const fetch{{Singular}}ById = Helpers.api.createAppThunk(SLICE_NAME + '/fetchById', ({ id, params, config }) => {{Singular}}Service.getById({ id, params, config }));
export const create{{Singular}} = Helpers.api.createAppThunk(SLICE_NAME + '/create', ({ data, config }) => {{Singular}}Service.create({ data, config }));
export const update{{Singular}} = Helpers.api.createAppThunk(SLICE_NAME + '/update', ({ id, data, config }) => {{Singular}}Service.update({ id, data, config }));
export const delete{{Singular}} = Helpers.api.createAppThunk(SLICE_NAME + '/delete', ({ id, config }) => {{Singular}}Service.delete({ id, config }));
export const patch{{Singular}} = Helpers.api.createAppThunk(SLICE_NAME + '/patch', ({ id, data, config }) => {{Singular}}Service.patch({ id, data, config }));

/* =======================
   Slice
======================= */
const {{plural}}Slice = createSlice(
{
    name: SLICE_NAME,
    initialState: 
    {
        list: [],
        item: null,
        loading: {},
    },
    reducers: 
    {
        // Limpia el item. Llámalo al abrir el formulario en modo "crear"
        // para asegurarte de que no queden datos de una edición anterior.
        unset{{Singular}}Item(state) { state.item = null; }
    },
    extraReducers: (builder) => 
    {
        builder.addMatcher(
            (action) => action.type.startsWith(SLICE_NAME + '/'),
            (state, action) => 
            {
                const parts = action.type.split('/');
                const methodName = parts[1];
                const status = parts[2];

                state.loading[methodName] = (status === 'pending');

                if(status === 'fulfilled') 
                {
                    if(methodName === 'fetchAll') { state.list = action.payload?.data ?? action.payload; }
                    if(methodName === 'fetchById') { state.item = action.payload?.data ?? action.payload; }
                }
            }
        )
    }
});

export const { unset{{Singular}}Item } = {{plural}}Slice.actions;
export default {{plural}}Slice.reducer;
