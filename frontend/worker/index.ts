interface IEnv {
  BACKEND_URL: string
}

/** The API shares the address of the web app, because its cookies only work on one address. */
const worker = {
  fetch(request: Request, { BACKEND_URL }: IEnv): Promise<Response> {
    const { pathname, search } = new URL(request.url)
    return fetch(new Request(new URL(pathname + search, BACKEND_URL), request))
  },
}

export default worker
