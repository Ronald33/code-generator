import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'

import useConfirm from '@/lib/useConfirm/useConfirm';

import PageTitle from '@/components/PageTitle';
import PageBody from '@/components/PageBody';

import {{Plural}}Table from './components/{{Plural}}Table';
import {{Plural}}Form from './components/{{Plural}}Form';

import HelpersUI from '@/utils/HelpersUI';

import
{
    fetch{{Plural}},
    fetch{{Singular}}ById,
    create{{Singular}},
    update{{Singular}},
    delete{{Singular}},
    unset{{Singular}}Item,
} from './slices/{{plural}}Slice'

const ERROR_TARGET = 'form_{{singular}}'

/* =======================
   Component
======================= */
const {{Plural}}Page = () =>
{
    const confirm = useConfirm();
    const dispatch = useDispatch();

    const { list: {{plural}}, item: {{singular}}, loading } = useSelector((state) => state.{{plural}});

    // Carga inicial de datos
    useEffect(() => 
    {
        dispatch(fetch{{Plural}}());
    }, [])

    // Estado del formulario
    const [formOpen, setFormOpen] = useState(false);

    /* =======================
       Acciones del header
    ======================= */
    const getAcciones = () => [
        {
            label:   'Nueva {{etiquetaSingular}}',
            icon:    'bi-plus-lg',
            onClick: handleAbrirFormAgregar,
        },
        {
            label:   'Refrescar',
            icon:    'bi-arrow-clockwise',
            onClick: () => dispatch(fetch{{Plural}}()),
        },
        {
            label:   'Refrescar sin loader',
            icon:    'bi-arrow-clockwise',
            onClick: () => dispatch(fetch{{Plural}}({ config: { showLoading: false } })),
        },
    ]

    /* =======================
       Handlers
    ======================= */
    const handleAbrirFormAgregar = () => 
    {
        dispatch(unset{{Singular}}Item())
        setFormOpen(true)
    }

    const handleAbrirFormEditar = async (item) => 
    {
        await dispatch(fetch{{Singular}}ById({id:item.id}));
        setFormOpen(true)
    }

    const handleCerrarForm = () => 
    {
        setFormOpen(false)
    }

    const handleGuardar = async (formData) => 
    {
        const config = { errorTarget: ERROR_TARGET }
        
        const response = await dispatch({{singular}} ? update{{Singular}}({ id: {{singular}}.id, data: formData, config }) : create{{Singular}}({ data: formData, config }))
        
        if(response.payload.success)
        {
            dispatch(fetch{{Plural}}())
            handleCerrarForm()
            HelpersUI.toast.success('{{EtiquetaSingular}} guardada correctamente')
        }
    }

    const handleEliminar = async (item) => 
    {
        const confirmed = await confirm({
            title: '¿Eliminar {{EtiquetaSingular}}?',
            message: `¿Estás seguro que deseas eliminar "${item.nombre}"?`,
        });
        
        if(!confirmed) { return; }
        
        const result = await dispatch(delete{{Singular}}({ id: item.id }))
        const response = result.payload;
        
        if(response.success) {
            dispatch(fetch{{Plural}}())
            HelpersUI.toast.success('{{EtiquetaSingular}} eliminada correctamente')
        } else {
            HelpersUI.toast.error('No se pudo eliminar la {{EtiquetaSingular}}')
        }
    }

    /* =======================
       Render
    ======================= */
    return (
        <>
            <PageTitle actions={HelpersUI.gearDropdown(getAcciones())}>
                {{EtiquetaPlural}}
            </PageTitle>
            <PageBody>
                <{{Plural}}Table data={{{plural}}} loading={loading['fetchAll']}
                    onEditar={handleAbrirFormEditar}
                    onEliminar={handleEliminar}
                    getAcciones={getAcciones}
                />
            </PageBody>

            <{{Plural}}Form open={formOpen} {{singular}}={{{singular}}} label={ERROR_TARGET}
                onClose={handleCerrarForm}
                onSubmit={handleGuardar}
            />
        </>
    )
}

export default {{Plural}}Page;
