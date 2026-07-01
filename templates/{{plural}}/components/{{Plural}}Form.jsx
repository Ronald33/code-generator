import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Modal } from 'react-bootstrap';
import ErrorMessage from '@/lib/ErrorMessage';
import FormError from '@/lib/FormError';

/* =======================
   Validation
======================= */
const schema = yup.object(
{
    nombre: yup.string().required().max(10),
});

/* =======================
   Fields
======================= */
const {{Singular}}Fields = ({ register, errors, label }) =>
{
    return (
        <>
            <div className="mb-3">
                <label className="form-label">
                    Nombre <span className="text-danger">*</span>
                </label>
                <input
                    {...register('nombre')}
                    type="text"
                    className={`form-control ${errors.nombre ? 'is-invalid' : ''}`}
                    placeholder="Nombre de la {{etiquetaSingular}}"
                />
                <ErrorMessage errors={errors} name="nombre" />
            </div>
            <div className="mt-3">
                <FormError name={label} />
            </div>
        </>
    );
};

/* =======================
   Component
======================= */
const {{Plural}}Form = ({ open, onClose, onSubmit, {{singular}}, label }) => 
{
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isValid, isDirty },
    } = useForm({
        resolver: yupResolver(schema),
        mode: 'onChange',
    });

    // Carga valores al abrir
    useEffect(() => 
    {
        if(open)
        {
            reset({{singular}} ? { nombre: {{singular}}.nombre } : { nombre: '' });
        }
    }, [open, {{singular}}]);

    return (
        <Modal show={open} onHide={onClose} centered>
            <Modal.Header closeButton>
                <Modal.Title>
                    {{{singular}} ? 'Editar {{etiquetaSingular}}' : 'Nueva {{etiquetaSingular}}'}
                </Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <{{Singular}}Fields register={register} errors={errors} label={label} />
            </Modal.Body>
            <Modal.Footer>
                <button className="btn btn-secondary" onClick={onClose}>
                    Cancelar
                </button>
                <button className="btn btn-primary" disabled={!isValid || !isDirty}
                    onClick={handleSubmit(onSubmit)}
                >
                    Guardar
                </button>
            </Modal.Footer>
        </Modal>
    );
};

export default {{Plural}}Form;
