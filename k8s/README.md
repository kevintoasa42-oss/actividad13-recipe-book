# Despliegue del Recipe Book en Kubernetes

Orden de aplicación de los manifiestos:

```bash
kubectl apply -f 01-namespace.yaml
kubectl apply -f 02-configmap.yaml
kubectl apply -f 03-storage.yaml
kubectl apply -f 04-statefulset-mongo.yaml
kubectl apply -f 05-deployment-backend.yaml
kubectl apply -f 06-deployment-frontend.yaml
kubectl apply -f 07-networkpolicy.yaml
```

O de una sola vez: `kubectl apply -f .`

## 1. Construir las imagenes

```bash
cd Actividad13
docker build -t recipes-backend:1.0 ./backend
docker build -t recipes-frontend:1.0 ./frontend
```

La URL del backend NO se hornea en la imagen: el frontend la lee en runtime
de la variable `VITE_BACKEND_URL`, que el contenedor escribe en `config.js`
al arrancar. Se configura en `06-deployment-frontend.yaml` (o con
`kubectl set env deploy/frontend VITE_BACKEND_URL=http://<DNS-ELB-BACKEND> -n actividad3`)
y puede cambiarse sin reconstruir la imagen.

## 2. Publicar las imagenes en Amazon ECR (clúster EKS)

Los nodos de EKS descargan las imagenes de un registro, por lo que hay que
subirlas a Amazon ECR:

```bash
# Autenticar Docker contra ECR (sustituir <CUENTA> y elegir region)
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <CUENTA>.dkr.ecr.us-east-1.amazonaws.com

# Crear los repositorios
aws ecr create-repository --repository-name recipes-backend  --region us-east-1
aws ecr create-repository --repository-name recipes-frontend --region us-east-1

# Etiquetar y subir (sustituir <CUENTA>)
docker tag recipes-backend:1.0  <CUENTA>.dkr.ecr.us-east-1.amazonaws.com/recipes-backend:1.0
docker tag recipes-frontend:1.0 <CUENTA>.dkr.ecr.us-east-1.amazonaws.com/recipes-frontend:1.0
docker push <CUENTA>.dkr.ecr.us-east-1.amazonaws.com/recipes-backend:1.0
docker push <CUENTA>.dkr.ecr.us-east-1.amazonaws.com/recipes-frontend:1.0
```

Despues, actualizar el campo `image:` de `05-deployment-backend.yaml` y
`06-deployment-frontend.yaml` con la URI completa de ECR.

Alternativa rapida para pruebas: Docker Hub (docker login + docker tag + docker push).

## 3. Verificación

```bash
kubectl get all -n actividad3
kubectl get pvc -n actividad3
kubectl logs -f deploy/backend -n actividad3      # debe mostrar "Connected to MongoDB!"
kubectl rollout status deployment/frontend -n actividad3
```

Acceso a la aplicacion: `http://<DNS-ELB-FRONTEND>`
Acceso a la API: `http://<DNS-ELB-BACKEND>/api/recipes`

## Notas

- Si los pods del backend quedan `Pending` por el PVC (ReadWriteOnce con 2 replicas
  en nodos distintos), reduce `replicas: 1` en `05-deployment-backend.yaml` o usa un
  volumen ReadWriteMany.
- La NetworkPolicy requiere un CNI que la soporte (Flannel NO aplica NetworkPolicies;
  usa Calico o valida solo su definicion en el informe).
